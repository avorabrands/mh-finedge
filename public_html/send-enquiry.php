<?php
/**
 * MH FinEdge Consulting — enquiry form handler
 * ------------------------------------------------------------
 * - Server-side validation and sanitisation
 * - Spam protection: honeypot, minimum fill time, per-IP rate limit, link limit
 * - Header-injection-safe email via SMTP (recommended) or PHP mail()
 * - Optional CSV backup log stored outside public access
 * - Returns JSON for fetch() requests; redirects for no-JS form posts
 *
 * Configuration lives OUTSIDE this file — see includes/config.sample.php.
 * Credentials are never sent to the browser.
 */
declare(strict_types=1);

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');

$wantsJson = (isset($_SERVER['HTTP_ACCEPT']) && str_contains($_SERVER['HTTP_ACCEPT'], 'application/json'))
    || (($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'fetch');

function respond(bool $ok, string $message, array $errors = [], int $code = 200): never {
    global $wantsJson;
    http_response_code($code);
    if ($wantsJson) {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode(['ok' => $ok, 'message' => $message, 'errors' => (object)$errors], JSON_UNESCAPED_UNICODE);
    } else {
        // No-JS fallback: plain, honest status page.
        header('Content-Type: text/html; charset=utf-8');
        $t = $ok ? 'Enquiry sent' : 'Enquiry not sent';
        $m = htmlspecialchars($message, ENT_QUOTES, 'UTF-8');
        $list = '';
        foreach ($errors as $e) { $list .= '<li>' . htmlspecialchars($e, ENT_QUOTES, 'UTF-8') . '</li>'; }
        echo "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"robots\" content=\"noindex\"><title>$t</title><link rel=\"stylesheet\" href=\"assets/css/style.css\"></head><body><main class=\"section\"><div class=\"container narrow\"><div class=\"form-card\"><h1 style=\"font-size:1.8rem\">$t</h1><p>$m</p>" . ($list ? "<ul>$list</ul>" : '') . "<p><a class=\"btn btn-dark\" href=\"contact.html\">Back to contact page</a></p></div></div></main></body></html>";
    }
    exit;
}

// ---------- Load configuration ----------
$configPaths = [
    dirname(__DIR__) . '/mhfe-config.php',      // preferred: one level ABOVE public_html
    __DIR__ . '/includes/config.php',           // fallback: protected by includes/.htaccess
];
$config = null;
foreach ($configPaths as $p) { if (is_file($p)) { $config = require $p; break; } }
if (!is_array($config) || empty($config['to_email'])) {
    error_log('[MHFE] Enquiry handler not configured (config file missing).');
    respond(false, 'The enquiry form is not configured on the server yet.', [], 503);
}

// ---------- Method + origin checks ----------
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(false, 'Invalid request method.', [], 405);
}
if (!empty($config['allowed_hosts']) && !empty($_SERVER['HTTP_ORIGIN'])) {
    $originHost = parse_url($_SERVER['HTTP_ORIGIN'], PHP_URL_HOST);
    if (!in_array($originHost, (array)$config['allowed_hosts'], true)) {
        respond(false, 'Request origin not allowed.', [], 403);
    }
}
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 20000) {
    respond(false, 'Your message is too large.', [], 413);
}

// ---------- Helpers ----------
function clean(string $v, int $max): string {
    $v = str_replace("\0", '', $v);
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v) ?? '';
    $v = trim($v);
    return mb_substr($v, 0, $max, 'UTF-8');
}
function oneLine(string $v): string { return trim(preg_replace('/[\r\n\t]+/', ' ', $v) ?? ''); }
$post = fn(string $k): string => is_string($_POST[$k] ?? null) ? $_POST[$k] : '';

// ---------- Spam checks (silent where appropriate) ----------
$ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
if ($post('website') !== '') {
    // Honeypot filled: pretend success without sending, to avoid teaching bots.
    respond(true, 'We will get back to you shortly.');
}
$started = (int)$post('started');
$nowMs = (int)(microtime(true) * 1000);
if ($started > 0 && ($nowMs - $started) < 3000) {
    respond(false, 'The form was submitted too quickly. Please wait a moment and try again.', [], 429);
}

$storageDir = rtrim($config['storage_dir'] ?? (__DIR__ . '/storage'), '/');
if (!is_dir($storageDir)) { @mkdir($storageDir, 0750, true); }
$rateFile = $storageDir . '/ratelimit.json';
$limit = (int)($config['rate_limit_per_hour'] ?? 5);
$rates = [];
$fh = @fopen($rateFile, 'c+');
if ($fh && flock($fh, LOCK_EX)) {
    $rates = json_decode(stream_get_contents($fh) ?: '[]', true) ?: [];
    $key = hash('sha256', $ip . ($config['secret'] ?? ''));
    $cut = time() - 3600;
    foreach ($rates as $k => $times) { $rates[$k] = array_values(array_filter((array)$times, fn($t) => $t > $cut)); if (!$rates[$k]) unset($rates[$k]); }
    if (count($rates[$key] ?? []) >= $limit) {
        flock($fh, LOCK_UN); fclose($fh);
        respond(false, 'Too many enquiries from your connection in the last hour. Please call or WhatsApp us instead.', [], 429);
    }
    $rates[$key][] = time();
    ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($rates)); fflush($fh);
    flock($fh, LOCK_UN); fclose($fh);
}

// ---------- Validate ----------
$name     = oneLine(clean($post('name'), 80));
$phoneRaw = oneLine(clean($post('phone'), 20));
$email    = oneLine(clean($post('email'), 120));
$business = oneLine(clean($post('business'), 120));
$service  = oneLine(clean($post('service'), 120));
$message  = clean($post('message'), 2000);
$source   = oneLine(clean($post('source'), 80));
$consent  = $post('consent') === 'yes';

$errors = [];
if ($name === '' || mb_strlen($name) < 2 || !preg_match("/^[\p{L} .'-]+$/u", $name)) $errors['name'] = 'Please enter your full name using letters only.';
$phone = preg_replace('/[\s()-]/', '', $phoneRaw) ?? '';
if (!preg_match('/^(\+?91)?[6-9]\d{9}$/', $phone) && !preg_match('/^\+\d{8,15}$/', $phone)) $errors['phone'] = 'Please enter a valid phone number.';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors['email'] = 'Please enter a valid email address.';
$allowedServices = $config['services'] ?? (json_decode((string)@file_get_contents(__DIR__ . '/includes/services.json'), true) ?: []);
if ($service === '' || ($allowedServices && !in_array($service, $allowedServices, true))) $errors['service'] = 'Please choose a service from the list.';
if (mb_strlen($message) < 10) $errors['message'] = 'Please add a little more detail (at least 10 characters).';
if (preg_match_all('~https?://|www\.~i', $message) > 2) $errors['message'] = 'Please remove links from your message.';
if (!$consent) $errors['consent'] = 'Please agree so we can contact you about your enquiry.';
if ($errors) respond(false, 'Please correct the highlighted fields.', $errors, 422);

// ---------- Compose ----------
$site = $config['site_name'] ?? 'MH FinEdge Consulting';
$subject = "New enquiry: {$service} — {$name}";
$when = (new DateTimeImmutable('now', new DateTimeZone('Asia/Kolkata')))->format('d M Y, h:i A T');
$body = "New website enquiry — {$site}\n"
      . str_repeat('-', 44) . "\n"
      . "Name:      {$name}\n"
      . "Phone:     {$phone}\n"
      . "Email:     {$email}\n"
      . "Business:  " . ($business !== '' ? $business : '-') . "\n"
      . "Service:   {$service}\n"
      . "Page:      " . ($source !== '' ? $source : '-') . "\n"
      . "Received:  {$when}\n"
      . str_repeat('-', 44) . "\n\n"
      . $message . "\n\n"
      . "--\nReply directly to this email to respond to the enquirer.\n";

// ---------- Optional backup log (CSV, not web-accessible) ----------
if (!empty($config['log_enquiries'])) {
    $csv = $storageDir . '/enquiries.csv';
    $new = !is_file($csv);
    if ($f = @fopen($csv, 'a')) {
        if (flock($f, LOCK_EX)) {
            if ($new) fputcsv($f, ['received', 'name', 'phone', 'email', 'business', 'service', 'page', 'message'], ',', '"', '\\');
            $safe = array_map(fn($v) => preg_match('/^[=+\-@]/', $v) ? "'" . $v : $v, [$when, $name, $phone, $email, $business, $service, $source, $message]);
            fputcsv($f, $safe, ',', '"', '\\');
            flock($f, LOCK_UN);
        }
        fclose($f);
    }
}

// ---------- Send ----------
$sent = false;
try {
    if (($config['transport'] ?? 'mail') === 'smtp') {
        $sent = smtp_send($config['smtp'], $config['from_email'], $config['from_name'] ?? $site, (array)$config['to_email'], $email, $name, $subject, $body);
    } else {
        $from = $config['from_email'];
        $headers = [
            'From' => mime_header($config['from_name'] ?? $site) . " <{$from}>",
            'Reply-To' => mime_header($name) . " <{$email}>",
            'MIME-Version' => '1.0',
            'Content-Type' => 'text/plain; charset=UTF-8',
            'Content-Transfer-Encoding' => '8bit',
            'X-Mailer' => 'MHFE-Web',
        ];
        $sent = mail(implode(',', (array)$config['to_email']), mime_header($subject), $body, $headers, '-f' . $from);
    }
} catch (Throwable $e) {
    error_log('[MHFE] Mail error: ' . $e->getMessage());
    $sent = false;
}

if (!$sent) {
    respond(false, 'Sorry — our server could not send your enquiry just now.', [], 502);
}
respond(true, 'We will get back to you shortly. For anything urgent, please call or WhatsApp us.');

// ===================================================================
function mime_header(string $s): string {
    $s = oneLine($s);
    return preg_match('/[^\x20-\x7E]/', $s) ? '=?UTF-8?B?' . base64_encode($s) . '?=' : str_replace(['"', '<', '>'], '', $s);
}

/** Minimal authenticated SMTP client (SSL on 465 or STARTTLS on 587). */
function smtp_send(array $c, string $from, string $fromName, array $to, string $replyTo, string $replyName, string $subject, string $body): bool {
    $host = $c['host']; $port = (int)$c['port']; $secure = $c['secure'] ?? 'ssl';
    $ctx = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true]]);
    $remote = ($secure === 'ssl' ? 'ssl://' : 'tcp://') . $host . ':' . $port;
    $s = @stream_socket_client($remote, $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $ctx);
    if (!$s) throw new RuntimeException("SMTP connect failed: $errstr ($errno)");
    stream_set_timeout($s, 15);
    $read = function () use ($s): string { $data = ''; while (($line = fgets($s, 515)) !== false) { $data .= $line; if (isset($line[3]) && $line[3] === ' ') break; } return $data; };
    $cmd = function (string $command, array $ok) use ($s, $read): string {
        if ($command !== '') fwrite($s, $command . "\r\n");
        $r = $read(); $code = (int)substr($r, 0, 3);
        if (!in_array($code, $ok, true)) throw new RuntimeException('SMTP error after "' . preg_replace('/AUTH.*|^[A-Za-z0-9+\/=]{12,}$/', '[auth]', $command) . '": ' . trim($r));
        return $r;
    };
    $ehloHost = preg_replace('/[^a-z0-9.\-]/i', '', $_SERVER['SERVER_NAME'] ?? 'localhost') ?: 'localhost';
    $cmd('', [220]);
    $cmd('EHLO ' . $ehloHost, [250]);
    if ($secure === 'tls') {
        $cmd('STARTTLS', [220]);
        if (!stream_socket_enable_crypto($s, true, STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | (defined('STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT') ? STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT : 0))) throw new RuntimeException('STARTTLS failed');
        $cmd('EHLO ' . $ehloHost, [250]);
    }
    $cmd('AUTH LOGIN', [334]);
    $cmd(base64_encode($c['username']), [334]);
    $cmd(base64_encode($c['password']), [235]);
    $cmd('MAIL FROM:<' . $from . '>', [250]);
    foreach ($to as $rcpt) $cmd('RCPT TO:<' . $rcpt . '>', [250, 251]);
    $cmd('DATA', [354]);
    $headers = 'Date: ' . date('r') . "\r\n"
        . 'From: ' . mime_header($fromName) . " <{$from}>\r\n"
        . 'To: ' . implode(', ', $to) . "\r\n"
        . 'Reply-To: ' . mime_header($replyName) . " <{$replyTo}>\r\n"
        . 'Subject: ' . mime_header($subject) . "\r\n"
        . 'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . (explode('@', $from)[1] ?? 'localhost') . ">\r\n"
        . "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n";
    $data = $headers . "\r\n" . chunk_split(base64_encode($body)) . "\r\n.";
    $cmd($data, [250]);
    $cmd('QUIT', [221]);
    fclose($s);
    return true;
}
