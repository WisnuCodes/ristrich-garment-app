{!! '<?xml version="1.0" encoding="UTF-8"?>' !!}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
@foreach ($halaman as $h)
    <url>
        <loc>{{ $h['url'] }}</loc>
@if ($h['diubah'])
        <lastmod>{{ $h['diubah'] }}</lastmod>
@endif
    </url>
@endforeach
</urlset>
