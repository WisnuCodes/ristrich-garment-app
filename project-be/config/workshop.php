<?php

/*
| Identitas usaha untuk email dan dokumen PDF.
| Nilai kontaknya harus sama dengan project-fe/src/constants/kontak.js.
*/

return [
    'nama'     => 'CV Ristrich Garment',
    'kota'     => 'Cimahi',
    'alamat'   => 'Cimahi, Jawa Barat',
    'telepon'  => '(0271) 789-2244',
    'whatsapp' => '6281234567890',
    'email'    => 'order@ristrich.com',

    'url_situs' => rtrim(env('FRONTEND_URL', 'http://localhost:5173'), '/'),
];
