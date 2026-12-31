<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <title>{{ $judul }} | {{ config('workshop.nama') }}</title>
    <meta name="description" content="{{ $deskripsi }}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="{{ config('workshop.nama') }}">
    <meta property="og:locale" content="id_ID">
    <meta property="og:title" content="{{ $judul }}">
    <meta property="og:description" content="{{ $deskripsi }}">
    @if ($gambar)
        <meta property="og:image" content="{{ $gambar }}">
        <meta name="twitter:card" content="summary_large_image">
    @endif
    <link rel="canonical" href="{{ $tujuan }}">
    <script>location.replace(@js($tujuan))</script>
</head>
<body>
    <p>{{ $judul }}</p>
    <p><a href="{{ $tujuan }}">Buka halaman</a></p>
</body>
</html>
