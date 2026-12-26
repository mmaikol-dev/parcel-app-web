<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="x-apple-disable-message-reformatting">
    <title>Verify your email address</title>
    <style>
        @keyframes verify-glow {
            0%, 100% { opacity: .55; transform: scale(.92); }
            50% { opacity: 1; transform: scale(1.08); }
        }

        @keyframes verify-shimmer {
            from { background-position: 0% 50%; }
            to { background-position: 100% 50%; }
        }

        .verify-glow {
            animation: verify-glow 2.4s ease-in-out infinite;
        }

        .verify-shimmer {
            background-size: 220% 100%;
            animation: verify-shimmer 3.5s ease-in-out infinite alternate;
        }

        @media (prefers-reduced-motion: reduce) {
            .verify-glow,
            .verify-shimmer {
                animation: none !important;
            }
        }

        @media only screen and (max-width: 620px) {
            .email-shell { padding: 20px 12px !important; }
            .email-card { width: 100% !important; }
            .email-content { padding: 32px 24px !important; }
            .email-brand { padding: 24px !important; }
            .email-title { font-size: 28px !important; line-height: 34px !important; }
        }
    </style>
</head>
<body style="margin:0; padding:0; background-color:#eef1f4; color:#19232d; font-family:Arial, Helvetica, sans-serif; -webkit-text-size-adjust:100%;">
    <div style="display:none; max-height:0; overflow:hidden; opacity:0; color:transparent;">
        One quick step to secure your {{ $appName }} account.
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#eef1f4" style="width:100%; background-color:#eef1f4;">
        <tr>
            <td class="email-shell" align="center" style="padding:48px 20px;">
                <table class="email-card" role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="width:600px; max-width:600px; overflow:hidden; background-color:#ffffff; border:1px solid #dce2e7; border-radius:20px;">
                    <tr>
                        <td class="email-brand" bgcolor="#141b23" style="padding:30px 38px 28px; background-color:#141b23;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                    <td valign="middle" style="width:46px;">
                                        <table role="presentation" width="38" height="38" cellspacing="0" cellpadding="0" border="0" bgcolor="#c8f169" style="width:38px; height:38px; background-color:#c8f169; border-radius:11px;">
                                            <tr><td align="center" valign="middle" style="color:#141b23; font-size:25px; line-height:30px; font-weight:800;">M</td></tr>
                                        </table>
                                    </td>
                                    <td valign="middle" style="color:#f4f7f2; font-size:16px; font-weight:700; letter-spacing:.2px;">
                                        {{ $appName }}
                                    </td>
                                    <td align="right" valign="middle" style="color:#a9b4bf; font-size:10px; font-weight:700; letter-spacing:1.8px; text-transform:uppercase;">
                                        Account security
                                    </td>
                                </tr>
                            </table>
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:28px;">
                                <tr>
                                    <td style="height:3px; border-radius:3px; background:#c8f169; background-image:linear-gradient(90deg,#c8f169,#ff8a5b,#c8f169);" class="verify-shimmer"></td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td class="email-content" style="padding:42px 46px 40px;">
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                    <td valign="middle" style="padding-right:9px; color:#71808d; font-size:11px; line-height:16px; font-weight:700; letter-spacing:1.7px; text-transform:uppercase;">
                                        Welcome aboard
                                    </td>
                                    <td valign="middle" width="8" height="8" bgcolor="#ff8a5b" class="verify-glow" style="width:8px; height:8px; background-color:#ff8a5b; border-radius:50%; font-size:0; line-height:0;">&nbsp;</td>
                                </tr>
                            </table>

                            <h1 class="email-title" style="margin:16px 0 14px; color:#17212b; font-size:34px; line-height:40px; letter-spacing:-1.1px; font-weight:750;">
                                Let’s verify your email.
                            </h1>
                            <p style="margin:0 0 14px; color:#35424e; font-size:16px; line-height:25px;">
                                Hi {{ $name }},
                            </p>
                            <p style="margin:0 0 28px; color:#64717c; font-size:15px; line-height:25px;">
                                Thanks for joining {{ $appName }}. Confirm this email address to finish setting up your account and keep your team’s parcel operations secure.
                            </p>

                            <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                    <td align="center" bgcolor="#c8f169" style="border-radius:11px; background-color:#c8f169;">
                                        <a href="{{ $url }}" target="_blank" style="display:inline-block; padding:15px 24px; border:1px solid #b7df5d; border-radius:11px; color:#17212b; font-size:15px; line-height:20px; font-weight:700; text-decoration:none;">
                                            Verify email address&nbsp; <span aria-hidden="true">→</span>
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:27px 0 8px; color:#74818c; font-size:12px; line-height:19px;">
                                Button not opening? Copy this link into your browser:
                            </p>
                            <p style="margin:0; overflow-wrap:anywhere; color:#526b3e; font-size:12px; line-height:19px;">
                                <a href="{{ $url }}" style="color:#526b3e; text-decoration:underline;">{{ $url }}</a>
                            </p>

                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:30px;">
                                <tr><td style="height:1px; background-color:#e8ecef; font-size:0; line-height:0;">&nbsp;</td></tr>
                            </table>
                            <p style="margin:20px 0 0; color:#77838d; font-size:12px; line-height:20px;">
                                This secure link expires in {{ $expiresInMinutes }} minutes. If you didn’t create a {{ $appName }} account, you can safely ignore this email.
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td bgcolor="#f8faf9" style="padding:17px 30px; border-top:1px solid #edf0f1; background-color:#f8faf9; color:#84909a; text-align:center; font-size:11px; line-height:18px;">
                            Sent with care by {{ $appName }}<br>
                            Please don’t reply to this automated message.
                        </td>
                    </tr>
                </table>
                <p style="margin:18px 0 0; color:#89949d; font-size:11px; line-height:17px; text-align:center;">
                    Secure your account. Keep your deliveries moving.
                </p>
            </td>
        </tr>
    </table>
</body>
</html>
