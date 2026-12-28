/**
 *  Developed by : Muchamad Desta Fadilah a.ka. topidesta
 *  Website      : https://topidesta.my.id
 *  Year         : 2026
 *  Description  : DataTables untuk halaman Lab -> Laporan Laboratorium.
 *                 Data dikelompokkan per pasien; detail tindakan lab
 *                 ditampilkan sebagai child row (tombol "Detail").
 *
 *  Elemen penanda : #table-laporan-lab
 *  Endpoint AJAX  : /lab/get-data-laporan-lab  (GET, JSON { data: [...], summary: {...} })
 *  Tombol refresh : #btn-refresh-laporan
 *  Filter         : #startDate, #endDate (tgl input lab), #cabang
 *
 *  Kolom tabel utama (10 kolom, 0-based):
 *    0  No (auto-number, non-orderable)
 *    1  No. RM
 *    2  Nama Pasien (+ jenis kelamin)
 *    3  Tgl Input Terakhir
 *    4  Jml Pemeriksaan
 *    5  No. Reg
 *    6  Dokter
 *    7  Cabang
 *    8  Petugas Input
 *    9  Aksi (toggle detail)
 *
 *  Child row (dari row.detail[]):
 *    Tgl Input | No. Reg | Kode | Tindakan Lab | Dokter | Cabang | Catatan | Aksi
 *
 *  Dependensi yang harus sudah dimuat sebelum file ini:
 *    - jquery.dataTables.min.js
 *    - dataTables.bootstrap5.min.js
 *    - dataTables.buttons.min.js + turunannya (html5, print, jszip, pdfmake)
 */

jQuery(document).ready(function ($) {
    if (!$('#table-laporan-lab').length) {
        return;
    }

    var $table  = $('#table-laporan-lab');
    var ajaxUrl = $('#dataTables-url').text().trim();
    var appBaseUrl = (typeof base_url !== 'undefined')
        ? base_url
        : ajaxUrl.replace(/lab\/get-data-laporan-lab.*$/, '');

    function escHtml(s) {
        return $('<div>').text(s === null || s === undefined ? '' : String(s)).html();
    }

    function jenisKelamin(kode) {
        var k = String(kode || '').toLowerCase();
        if (k === 'l') { return '<span class="badge bg-primary-subtle text-primary border ms-1" title="Laki-laki">L</span>'; }
        if (k === 'p') { return '<span class="badge bg-danger-subtle text-danger border ms-1" title="Perempuan">P</span>'; }
        return '';
    }

    function badgeList(teks) {
        if (!teks || teks === '-') {
            return '<span class="text-muted">-</span>';
        }
        return String(teks).split(',').map(function (item) {
            return '<span class="badge bg-light text-dark border me-1 mb-1">' + escHtml(item.trim()) + '</span>';
        }).join('');
    }

    function detailHtml(row) {
        var detail = (row && row.detail) ? row.detail : [];
        if (!detail.length) {
            return '<div class="text-muted p-2">Tidak ada detail pemeriksaan.</div>';
        }

        var html = '<div class="p-2 bg-light rounded">' +
            '<div class="table-responsive">' +
            '<table class="table table-sm table-bordered bg-white mb-0 align-middle">' +
            '<thead class="table-light"><tr>' +
                '<th>Tgl Input</th>' +
                '<th>No. Reg</th>' +
                '<th>Kode</th>' +
                '<th>Tindakan Lab</th>' +
                '<th>Dokter</th>' +
                '<th>Cabang</th>' +
                '<th>Catatan</th>' +
                '<th class="text-center" style="width:110px">Aksi</th>' +
            '</tr></thead><tbody>';

        detail.forEach(function (d) {
            var noReg = encodeURIComponent(d.no_reg || '');
            var urlHasil = appBaseUrl + 'lab/hasil?no_reg=' + noReg;
            html += '<tr>' +
                '<td class="text-nowrap"><i class="far fa-clock text-muted me-1"></i>' + escHtml(d.tgl_input_fmt || '-') + '</td>' +
                '<td class="text-nowrap"><span class="badge bg-secondary font-monospace">' + escHtml(d.no_reg || '-') + '</span></td>' +
                '<td class="text-nowrap"><span class="badge bg-light text-dark border font-monospace">' + escHtml(d.kode_tindakan || '-') + '</span></td>' +
                '<td class="fw-semibold">' + escHtml(d.nama_tindakan || '-') + '</td>' +
                '<td>' + escHtml(d.nama_dokter || '-') + '</td>' +
                '<td>' + escHtml(d.nama_cabang || '-') + '</td>' +
                '<td>' + (d.catatan ? escHtml(d.catatan) : '<span class="text-muted">-</span>') + '</td>' +
                '<td class="text-center text-nowrap">' +
                    '<a href="' + urlHasil + '" class="btn btn-xs btn-outline-info text-nowrap" title="Lihat Hasil Lab">' +
                        '<i class="fas fa-file-medical-alt me-1"></i>Hasil Lab' +
                    '</a>' +
                '</td>' +
            '</tr>';
        });

        html += '</tbody></table></div></div>';
        return html;
    }

    function perbaruiRingkasan(json) {
        if (!json || !json.summary) {
            return;
        }
        $('#laporan-total-pasien').text(json.summary.total_pasien || 0);
        $('#laporan-total-pemeriksaan').text(json.summary.total_pemeriksaan || 0);
    }

    /* ================================================================
     * Inisialisasi DataTables Server-Side
     * ================================================================ */
    var table = $table.DataTable({
        processing:  true,
        serverSide:  true,
        searchDelay: 500,
        ajax: {
            url:  ajaxUrl,
            type: 'GET',
            data: function (d) {
                d.startDate = $('#startDate').val() || '';
                d.endDate   = $('#endDate').val() || '';
                d.cabang    = $('#cabang').val() || '';
            }
        },
        order: [[3, 'desc']], /* Default urutkan Tgl Input Terakhir terbaru */
        createdRow: function (row) {
            /* Penanda baris utama pasien (bukan child row detail) */
            $(row).addClass('row-pasien-clickable');
        },
        columns: [
            {
                data: null,
                orderable: false,
                searchable: false,
                className: 'text-center',
                render: function (data, type, row, meta) {
                    return meta.row + meta.settings._iDisplayStart + 1;
                }
            },
            {
                data: 'nomor_rm',
                className: 'text-nowrap',
                render: function (data) {
                    return '<strong>' + escHtml(data || '-') + '</strong>';
                }
            },
            {
                data: 'nama_pasien',
                render: function (data, type, row) {
                    return '<span class="fw-semibold text-primary">' + escHtml(data || '-') + '</span>'
                        + jenisKelamin(row.jenkel_ortu);
                }
            },
            {
                data: 'tgl_terakhir_fmt',
                className: 'text-nowrap',
                render: function (data) {
                    return data
                        ? '<i class="far fa-clock text-muted me-1"></i>' + escHtml(data)
                        : '-';
                }
            },
            {
                data: 'jumlah_pemeriksaan',
                className: 'text-center text-nowrap',
                render: function (data) {
                    return '<span class="badge bg-info text-dark">' + escHtml(data || 0) + '</span>';
                }
            },
            {
                data: 'daftar_no_reg',
                render: function (data) {
                    return badgeList(data);
                }
            },
            {
                data: 'daftar_dokter',
                render: function (data) {
                    return escHtml(data || '-');
                }
            },
            {
                data: 'daftar_cabang',
                render: function (data) {
                    return badgeList(data);
                }
            },
            {
                data: 'daftar_petugas',
                render: function (data) {
                    return escHtml(data || '-');
                }
            },
            {
                data: null,
                orderable: false,
                searchable: false,
                className: 'text-center text-nowrap',
                render: function (data, type, row) {
                    var jumlah = (row.detail || []).length || row.jumlah_pemeriksaan || 0;
                    return '<button type="button" class="btn btn-xs btn-outline-primary btn-detail-pasien text-nowrap" title="Lihat detail tindakan lab">' +
                        '<i class="fas fa-list-ul me-1"></i>Detail (' + escHtml(jumlah) + ')' +
                    '</button>';
                }
            }
        ],
        pageLength: 10,
        lengthMenu: [
            [10, 25, 50, 100],
            ['10', '25', '50', '100']
        ],
        buttons: [
            {
                extend: 'copy',
                text: '<i class="far fa-copy me-1"></i> Salin',
                className: 'btn btn-sm btn-light border'
            },
            {
                extend: 'excel',
                text: '<i class="far fa-file-excel me-1 text-success"></i> Excel',
                className: 'btn btn-sm btn-light border',
                title: 'Laporan Laboratorium'
            },
            {
                extend: 'csv',
                text: '<i class="far fa-file-alt me-1 text-info"></i> CSV',
                className: 'btn btn-sm btn-light border',
                title: 'Laporan Laboratorium'
            },
            {
                extend: 'pdf',
                text: '<i class="far fa-file-pdf me-1 text-danger"></i> PDF',
                className: 'btn btn-sm btn-light border',
                title: 'Laporan Laboratorium'
            },
            {
                extend: 'print',
                text: '<i class="fas fa-print me-1 text-primary"></i> Cetak',
                className: 'btn btn-sm btn-light border',
                title: 'Laporan Laboratorium'
            }
        ],
        dom:
            "<'row mb-1'<'col-12'B>>" +
            "<'row mb-2'<'col-sm-12 col-md-6'l><'col-sm-12 col-md-6'f>>" +
            "<'row'<'col-sm-12'tr>>" +
            "<'row mt-2'<'col-sm-12 col-md-5'i><'col-sm-12 col-md-7'p>>",
        language: {
            processing:     '<i class="fa fa-spinner fa-spin fa-fw me-1"></i> Memuat data...',
            search:         'Cari Pasien:',
            searchPlaceholder: 'Ketik No. Reg / Nama / RM / Tindakan...',
            lengthMenu:     'Tampilkan _MENU_ pasien',
            info:           'Menampilkan _START_ – _END_ dari _TOTAL_ pasien',
            infoEmpty:      'Menampilkan 0 sampai 0 dari 0 pasien',
            infoFiltered:   '(disaring dari _MAX_ total pasien)',
            zeroRecords:    'Tidak ditemukan data laporan lab yang sesuai',
            emptyTable:     'Belum ada data input hasil lab',
            paginate: {
                first:    'Awal',
                last:     'Akhir',
                next:     'Berikutnya',
                previous: 'Sebelumnya'
            }
        }
    });

    table.on('xhr.dt', function (e, settings, json) {
        perbaruiRingkasan(json);
    });

    /* ================================================================
     * Toggle child row: detail tindakan lab per pasien.
     * Bisa lewat tombol "Detail" maupun klik baris pasien.
     * ================================================================ */
    function toggleDetail(row) {
        if (!row || !row.data()) {
            return;
        }

        var $btn = $(row.node()).find('.btn-detail-pasien');
        var $icon = $btn.find('i');

        if (row.child.isShown()) {
            row.child.hide();
            $btn.removeClass('btn-primary').addClass('btn-outline-primary');
            $icon.removeClass('fa-chevron-up').addClass('fa-list-ul');
            return;
        }

        row.child(detailHtml(row.data())).show();
        $btn.removeClass('btn-outline-primary').addClass('btn-primary');
        $icon.removeClass('fa-list-ul').addClass('fa-chevron-up');
    }

    // Tombol Detail di kolom Aksi
    $table.on('click', '.btn-detail-pasien', function (e) {
        e.preventDefault();
        e.stopPropagation();
        toggleDetail(table.row($(this).closest('tr')));
    });

    // Klik baris pasien (selain link/tombol) juga membuka detail.
    // Baris child (detail yang sudah terbuka) diabaikan.
    $table.on('click', 'tbody tr.row-pasien-clickable', function (e) {
        if ($(e.target).closest('a, button, input, select, textarea').length) {
            return;
        }
        toggleDetail(table.row(this));
    });

    /* ================================================================
     * Komponen Pencarian (Select2 & Datepicker)
     * ================================================================ */
    if ($.fn.select2) {
        $('.select2, #cabang').select2({
            placeholder: 'Pilih Cabang',
            theme: 'bootstrap-5',
            allowClear: true,
        });
    }

    if ($.fn.datepicker) {
        $('.date-picker').datepicker({
            format: 'dd-mm-yyyy',
            weekStart: 1,
            language: 'id',
            autoclose: true,
            todayHighlight: true
        });
    }

    /* ================================================================
     * Event Filter Pencarian
     * ================================================================ */
    $('#form-filter-laporan-lab').on('submit', function (e) {
        e.preventDefault();
        table.ajax.reload();
    });

    $('#cabang').on('change', function () {
        table.ajax.reload();
    });

    /* ================================================================
     * Tombol Muat Ulang
     * ================================================================ */
    $('#btn-refresh-laporan').on('click', function (e) {
        e.preventDefault();

        var $btn  = $(this);
        var $icon = $btn.find('i');
        $icon.addClass('fa-spin');
        $btn.addClass('disabled').prop('disabled', true);

        table.ajax.reload(function () {
            $icon.removeClass('fa-spin');
            $btn.removeClass('disabled').prop('disabled', false);
        }, false);
    });

    /* ================================================================
     * Order / hasil lab baru — tabel ikut diperbarui
     * ================================================================ */
    ['sockudo:lab-baru', 'sockudo:lab-paket-baru'].forEach(function (ev) {
        document.addEventListener(ev, function () {
            table.ajax.reload(null, false);
        });
    });
});
