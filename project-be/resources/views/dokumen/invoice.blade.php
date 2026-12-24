@php
    $rp = fn (int $n) => App\Models\Pemesanan::rupiah($n);
    $tgl = fn ($t) => Illuminate\Support\Carbon::parse($t)->locale('id')->translatedFormat('j F Y');
    $disetujui = $pesanan->tanggal_tahap['Pesanan Diterima'] ?? $pesanan->created_at;
    $pas = $pesanan->harga_final % $pesanan->total_pcs === 0;
    $ukuran = collect($pesanan->rincian_ukuran)->filter()->map(fn ($jumlah, $nama) => "{$nama} {$jumlah}")->implode(', ');
    $rincian = array_filter([
        'Bahan' => $pesanan->jenis_bahan,
        'Warna' => $pesanan->warna_kain,
        'Ukuran' => $ukuran,
    ]);
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Invoice {{ $nomor }}</title>
    <style>
        @@page { margin: 40pt 44pt 64pt; }
        @include('dokumen.gaya')
        .kaki { bottom: -36pt; }
        .info { margin-top: 20pt; }
        .info .meta td { padding-bottom: 3pt; }
        .barang { margin-top: 24pt; }
        .barang th { padding: 7pt 10pt; background-color: #f1f5f9; font-weight: 600; border-bottom: 0.5pt solid #94a3b8; }
        .barang td { padding: 10pt; border-bottom: 0.5pt solid #cbd5e1; }
        .jumlah { width: 60%; margin: 12pt 0 0 40%; }
        .jumlah td { padding: 4pt 10pt 6pt; }
        .jumlah .akhir td { padding: 8pt 10pt; border-top: 1pt solid #0f172a; font-size: 11pt; font-weight: 700; }
        .bayar { margin-top: 26pt; page-break-inside: avoid; }
    </style>
</head>
<body>
<div class="kaki">
    Invoice ini bukan faktur pajak. Pertanyaan soal tagihan: WhatsApp +{{ config('workshop.whatsapp') }}, sebutkan nomor pesanan {{ $pesanan->kode_resi }}.
</div>

@include('dokumen.kop', ['judul' => 'INVOICE'])

<table class="info"><tr>
    <td style="width: 52%; padding-right: 20pt;">
        <p class="redup">Ditagihkan kepada</p>
        <p class="tebal" style="font-size: 10.5pt;">{{ $pesanan->user?->name ?? $pesanan->nama_penerima }}</p>
        <p>{{ $pesanan->user?->phone_number }}</p>
        <p>{{ $pesanan->user?->email }}</p>
        @if ($pesanan->alamat_pengiriman)
            <p style="margin-top: 8pt;" class="redup">Dikirim ke</p>
            <p>{{ $pesanan->nama_penerima }}, {{ $pesanan->telepon_penerima }}</p>
            <p>{!! nl2br(e($pesanan->alamat_pengiriman)) !!}</p>
        @endif
    </td>
    <td>
        <table class="meta">
            <tr><td class="redup">Tanggal invoice</td><td class="kanan">{{ $tgl(Illuminate\Support\Carbon::parse($disetujui)->timezone('Asia/Jakarta')) }}</td></tr>
            <tr><td class="redup">Nomor pesanan</td><td class="kanan">{{ $pesanan->kode_resi }}</td></tr>
            @if ($pesanan->target_selesai)
                <tr><td class="redup">Target selesai</td><td class="kanan">{{ $tgl($pesanan->target_selesai) }}</td></tr>
            @endif
            <tr><td class="redup">Status pembayaran</td><td class="kanan tebal">{{ $tagihan['status'] }}</td></tr>
        </table>
    </td>
</tr></table>

<table class="barang">
    <thead><tr>
        <th>Uraian</th>
        <th class="kanan utuh">Jumlah</th>
        <th class="kanan utuh">Harga satuan</th>
        <th class="kanan utuh">Total</th>
    </tr></thead>
    <tbody><tr>
        <td style="width: 48%;">
            <p class="tebal">{{ $pesanan->kategori_pakaian }}</p>
            @foreach ($rincian as $label => $nilai)
                <p class="redup">{{ $label }}: {{ $nilai }}</p>
            @endforeach
        </td>
        <td class="kanan utuh">{{ $pesanan->total_pcs }} pcs</td>
        <td class="kanan utuh">{{ $pas ? $rp(intdiv($pesanan->harga_final, $pesanan->total_pcs)) : 'Borongan' }}</td>
        <td class="kanan utuh">{{ $rp($pesanan->harga_final) }}</td>
    </tr></tbody>
</table>

<table class="jumlah">
    <tr><td>Total</td><td class="kanan utuh">{{ $rp($tagihan['harga_final']) }}</td></tr>
    @if ($tagihan['dp_tanggal'])
        <tr><td>DP diterima {{ $tgl($tagihan['dp_tanggal']) }}</td><td class="kanan utuh">- {{ $rp($tagihan['dp_nominal']) }}</td></tr>
    @endif
    @if ($tagihan['lunas_tanggal'])
        <tr>
            <td>{{ $tagihan['dp_tanggal'] ? 'Pelunasan' : 'Pembayaran' }} diterima {{ $tgl($tagihan['lunas_tanggal']) }}</td>
            <td class="kanan utuh">- {{ $rp($tagihan['harga_final'] - ($tagihan['dp_tanggal'] ? $tagihan['dp_nominal'] : 0)) }}</td>
        </tr>
    @endif
    <tr class="akhir"><td>Sisa tagihan</td><td class="kanan utuh">{{ $rp($tagihan['sisa']) }}</td></tr>
</table>

@if ($tagihan['sisa'] > 0)
    <div class="bayar">
        <p class="tebal">Pembayaran</p>
        <p>
            @if ($tagihan['dp_tanggal'])
                Pelunasan {{ $rp($tagihan['sisa']) }} dibayar setelah pakaian lolos QC dan sebelum pesanan dikirim atau diambil.
            @else
                DP {{ $rp($tagihan['dp_nominal']) }} dibayar saat pesanan disepakati. Sisanya dibayar setelah pakaian lolos QC.
            @endif
        </p>
        <p style="margin-top: 4pt;">
            @if (config('workshop.rekening'))
                Transfer ke <span class="tebal">{{ config('workshop.rekening') }}</span> dengan berita {{ $pesanan->kode_resi }}.
            @else
                Nomor rekening diberikan admin lewat WhatsApp +{{ config('workshop.whatsapp') }}.
            @endif
        </p>
    </div>
@endif
</body>
</html>
