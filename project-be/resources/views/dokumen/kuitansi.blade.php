<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Kuitansi {{ $nomor }}</title>
    <style>
        @@page { margin: 30pt 36pt 40pt; }
        @include('dokumen.gaya')
        .kaki { bottom: -20pt; }
        .isi { margin-top: 14pt; }
        .isi td { padding: 6pt 0; border-bottom: 0.5pt solid #cbd5e1; }
        .bawah { margin-top: 18pt; page-break-inside: avoid; }
        .nominal { display: inline-block; padding: 8pt 14pt; border: 1pt solid #0f172a; border-radius: 4pt; font-size: 15pt; line-height: 1.2; font-weight: 700; }
    </style>
</head>
<body>
<div class="kaki">Kuitansi untuk pesanan {{ $pesanan->kode_resi }}. Status pesanan bisa dilihat di {{ preg_replace('#^https?://#', '', config('workshop.url_situs')) }}/lacak.</div>

@include('dokumen.kop', ['judul' => 'KUITANSI'])

<table class="isi">
    <tr>
        <td class="redup" style="width: 27%;">Sudah terima dari</td>
        <td class="tebal">{{ $pesanan->user?->name ?? $pesanan->nama_penerima }}</td>
    </tr>
    <tr>
        <td class="redup">Uang sejumlah</td>
        <td>{{ $terbilang }}</td>
    </tr>
    <tr>
        <td class="redup">Untuk pembayaran</td>
        <td>{{ $untuk }} pesanan {{ $pesanan->kode_resi }}: {{ $pesanan->kategori_pakaian }}, {{ $pesanan->total_pcs }} pcs</td>
    </tr>
</table>

<table class="bawah"><tr>
    <td>
        <span class="nominal">{{ App\Models\Pemesanan::rupiah($nominal) }}</span>
        <p class="redup" style="margin-top: 8pt;">
            @if ($untuk === 'Uang muka (DP)' && $tagihan['sisa'] > 0)
                Sisa tagihan {{ App\Models\Pemesanan::rupiah($tagihan['sisa']) }}
            @elseif ($untuk !== 'Uang muka (DP)')
                Pesanan ini sudah lunas.
            @endif
        </p>
    </td>
    <td style="width: 38%; text-align: center;">
        <p>{{ config('workshop.kota') }}, {{ $tanggal->locale('id')->translatedFormat('j F Y') }}</p>
        <p style="margin-top: 52pt; border-top: 0.5pt solid #0f172a; padding-top: 4pt;" class="tebal">{{ config('workshop.nama') }}</p>
    </td>
</tr></table>
</body>
</html>
