{!! $judul !!}

@foreach ($paragraf as $teks)
{!! $teks !!}

@endforeach
@foreach ($rincian ?? [] as $label => $nilai)
{!! $label !!}: {!! $nilai !!}
@endforeach

{!! $tombol !!}:
{!! $tautan !!}

@isset($catatan)
{!! $catatan !!}

@endisset
{!! config('workshop.nama') !!}, {!! config('workshop.alamat') !!}
WhatsApp +{{ config('workshop.whatsapp') }}, email {{ config('workshop.email') }}
