<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $judul }}</title>
</head>
<body style="margin:0; padding:0; background-color:#f0f2f4; font-family:Poppins,'Segoe UI',Arial,sans-serif; color:#0f172a;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f0f2f4;">
<tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px; background-color:#ffffff; border:1px solid #e2e8f0; border-radius:8px;">
        <tr><td style="padding:24px 32px; border-bottom:1px solid #e2e8f0;">
            <table role="presentation" cellpadding="0" cellspacing="0"><tr>
                <td style="width:40px;"><img src="{{ $message->embed(resource_path('images/logo.png')) }}" width="40" height="40" alt="" style="display:block; border:0;"></td>
                <td style="padding-left:12px; font-size:15px; font-weight:700;">{{ config('workshop.nama') }}</td>
            </tr></table>
        </td></tr>
        <tr><td style="padding:32px;">
            <h1 style="margin:0 0 16px; font-size:21px; line-height:1.35; font-weight:700;">{{ $judul }}</h1>
            @foreach ($paragraf as $teks)
                <p style="margin:0 0 16px; font-size:15px; line-height:1.65; color:#334155;">{{ $teks }}</p>
            @endforeach
            @if (!empty($rincian))
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 24px; border-top:1px solid #e2e8f0;">
                    @foreach ($rincian as $label => $nilai)
                        <tr>
                            <td valign="top" style="padding:10px 16px 10px 0; border-bottom:1px solid #e2e8f0; font-size:14px; line-height:1.5; color:#475569;">{{ $label }}</td>
                            <td valign="top" align="right" style="padding:10px 0; border-bottom:1px solid #e2e8f0; font-size:14px; line-height:1.5; font-weight:600; word-break:break-word;">{{ $nilai }}</td>
                        </tr>
                    @endforeach
                </table>
            @endif
            <table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 0;"><tr>
                <td style="background-color:#f59e0b; border-radius:6px;">
                    <a href="{{ $tautan }}" style="display:inline-block; padding:13px 22px; font-size:15px; font-weight:600; color:#0f172a; text-decoration:none;">{{ $tombol }}</a>
                </td>
            </tr></table>
            @isset($catatan)
                <p style="margin:24px 0 0; font-size:13px; line-height:1.6; color:#475569;">{{ $catatan }}</p>
            @endisset
        </td></tr>
        <tr><td style="padding:20px 32px; border-top:1px solid #e2e8f0; font-size:13px; line-height:1.6; color:#475569;">
            {{ config('workshop.nama') }}, {{ config('workshop.alamat') }}<br>
            WhatsApp <a href="https://wa.me/{{ config('workshop.whatsapp') }}" style="color:#0f172a;">+{{ config('workshop.whatsapp') }}</a>, email <a href="mailto:{{ config('workshop.email') }}" style="color:#0f172a;">{{ config('workshop.email') }}</a>
        </td></tr>
    </table>
</td></tr>
</table>
</body>
</html>
