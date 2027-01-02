<table class="kop"><tr>
    <td style="width: 40pt;"><img class="tanda" alt="" src="data:image/svg+xml;base64,{{ base64_encode(file_get_contents(resource_path('images/logo.svg'))) }}"></td>
    <td>
        <p class="usaha">{{ config('workshop.nama') }}</p>
        <p class="redup">{{ config('workshop.alamat') }}</p>
        <p class="redup">{{ config('workshop.telepon') }}, {{ config('workshop.email') }}</p>
    </td>
    <td class="kanan">
        <p class="judul">{{ $judul }}</p>
        <p class="tebal" style="margin-top: 4pt;">{{ $nomor }}</p>
    </td>
</tr></table>
