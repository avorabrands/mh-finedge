<?php
/**
 * Enquiry form configuration — COPY this file, do not edit the sample.
 *
 * Recommended (most secure): copy to the folder ABOVE public_html as
 *     /home/<user>/domains/<yourdomain>/mhfe-config.php
 * Alternative: copy to public_html/includes/config.php (blocked from web access by .htaccess).
 *
 * Never commit the real file to version control or share it.
 */
return [
    'site_name'  => 'MH FinEdge Consulting',
    'to_email'   => ['mhfinedgeconsulting@gmail.com'],   // where enquiries are delivered
    // Must be a mailbox on YOUR domain (e.g. enquiries@mhfinedge.co.in) — Gmail addresses as "From" will be rejected/spam-filtered.
    'from_email' => 'enquiries@mhfinedge.co.in',
    'from_name'  => 'MH FinEdge Website',

    // 'smtp' (recommended on Hostinger) or 'mail' (PHP mail())
    'transport'  => 'smtp',
    'smtp' => [
        'host'     => 'smtp.hostinger.com',
        'port'     => 465,
        'secure'   => 'ssl',            // 'ssl' for 465, 'tls' for 587
        'username' => 'enquiries@mhfinedge.co.in',
        'password' => 'CHANGE-ME',      // mailbox password from hPanel → Emails
    ],

    // Only accept submissions from your own site (leave [] to skip the check)
    'allowed_hosts' => ['mhfinedge.co.in', 'www.mhfinedge.co.in'],

    'rate_limit_per_hour' => 5,          // max submissions per IP per hour
    'secret'       => 'replace-with-a-long-random-string',
    'log_enquiries'=> true,              // keep a CSV backup in storage_dir
    'storage_dir'  => __DIR__ . '/../storage',  // adjust if you move this file above public_html
];
