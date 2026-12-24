@foreach (['Regular' => 400, 'SemiBold' => 600, 'Bold' => 700] as $berkas => $tebal)
@@font-face {
    font-family: Poppins;
    font-weight: {{ $tebal }};
    src: url("{{ str_replace('\\', '/', resource_path("fonts/Poppins-{$berkas}.ttf")) }}") format("truetype");
}
@endforeach
body { margin: 0; font-family: Poppins, sans-serif; font-size: 9pt; line-height: 1.55; color: #0f172a; }
table { width: 100%; border-collapse: collapse; }
td, th { padding: 0; vertical-align: top; text-align: left; font-weight: 400; }
p { margin: 0; }
.kanan { text-align: right; }
.redup { color: #475569; }
.tebal { font-weight: 600; }
.utuh { white-space: nowrap; }
.kop { border-bottom: 1.5pt solid #0f172a; }
.kop td { padding-bottom: 12pt; }
.tanda { width: 30pt; height: 21.5pt; padding-top: 8.5pt; background-color: #020617; color: #fbbf24; font-size: 11pt; line-height: 1.2; font-weight: 700; text-align: center; border-radius: 4pt; }
.usaha { font-size: 12pt; line-height: 1.3; font-weight: 700; }
.judul { font-size: 18pt; line-height: 1.1; font-weight: 700; }
.kaki { position: fixed; left: 0; right: 0; font-size: 7.5pt; color: #475569; border-top: 0.5pt solid #cbd5e1; padding-top: 6pt; }
