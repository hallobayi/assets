/**
 *  Monitoring — JS untuk halaman laporan monitoring (jadwal dokter, stok obat).
 *
 *  Berisi:
 *   - Inisialisasi date-picker (bootstrap-datepicker)
 *   - Inisialisasi typeahead untuk cari dokter (.cariDokter)
 *   - Rincian per baris tabel (table[data-rincian] + tr.row-rincian)
 *
 *  typeahead.bundle.js sudah dimuat global di footer.php.
 *  Endpoint typeahead: master/dokter/typeahead (sama dengan pendaftaran).
 */
jQuery(document).ready(function () {
    var tokenHash = $('input[name=csrf_test_name]').val() || '';

    /* Date-picker (bootstrap-datepicker, format dd-mm-yyyy) */
    if ($.fn.datepicker && $('.date-picker').length) {
        $('.date-picker').datepicker({
            format: 'dd-mm-yyyy',
            autoclose: true,
            todayHighlight: true
        });
    }

    /* Cari Dokter — typeahead AJAX */
    if ($.fn.typeahead && $('.cariDokter').length) {
        $('.cariDokter').typeahead(
            {
                hint: true,
                highlight: true,
                minLength: 1,
            },
            {
                display: function (item) {
                    return item.value;
                },
                limit: 12,
                async: true,
                templates: {
                    empty: '<div class="d-flex justify-content-center p-2 text-muted">Data Dokter Tidak Ada!</div>',
                    suggestion: function (item) {
                        return '<div class="px-2 py-1">' + item.value + '</div>';
                    },
                },
                source: function (query, processSync, processAsync) {
                    return $.ajax({
                        url: base_url + 'master/dokter/typeahead',
                        dataType: 'json',
                        type: 'POST',
                        data: {
                            max_rows: 15,
                            q: query,
                        },
                        beforeSend: function (xhr) {
                            if (tokenHash) {
                                xhr.setRequestHeader('X-CSRF-Token', tokenHash);
                            }
                        },
                        success: function (data) {
                            var return_list = [],
                                i = data.length;
                            while (i--) {
                                return_list[i] = {
                                    id: data[i].nik,
                                    value: data[i].nik + ' - ' + data[i].nama_pegawai,
                                    nama_pegawai: data[i].nama_pegawai,
                                    nik: data[i].nik,
                                };
                            }
                            return processAsync(return_list);
                        },
                    });
                },
            }
        ).on('typeahead:selected', function ($e, datum) {
            $('#nama_pegawai').val(datum.nama_pegawai);
            $('#nik').val(datum.nik);
        });

        /* Kosongkan nik tersembunyi saat input dokter dikosongkan */
        $('.cariDokter').on('input typeahead:change', function () {
            if ($(this).val().trim() === '') {
                $('#nik').val('');
            }
        });
    }
});

/**
 * Rincian per baris: klik (atau Enter) pada tr.row-rincian membuka/menutup
 * rincian di bawah barisnya. Data diambil lewat AJAX saat pertama dibuka.
 *
 *  table[data-rincian] : {url, param: {...}, kolom: [{judul, field, tipe, total}]}
 *                        tipe: 'angka' | 'tanggal' | kosong (teks)
 *  tr[data-param]      : parameter khusus baris, digabung dengan param tabel
 */
jQuery(document).ready(function () {
    function format(nilai, tipe) {
        if (tipe === 'angka') {
            return Number(nilai || 0).toLocaleString('id-ID', { maximumFractionDigits: 2 });
        }
        if (nilai === null || nilai === undefined || nilai === '') {
            return '-';
        }
        /* Y-m-d -> d-m-Y */
        return tipe === 'tanggal' ? String(nilai).split('-').reverse().join('-') : nilai;
    }

    /* textContent, bukan innerHTML: isinya berasal dari database. */
    function tambahBaris(induk, kolom, tag, isi) {
        var tr = document.createElement('tr');
        kolom.forEach(function (k, i) {
            var sel = document.createElement(tag);
            sel.textContent = isi(k, i);
            if (k.tipe === 'angka') { sel.className = 'text-end'; }
            tr.appendChild(sel);
        });
        induk.appendChild(tr);
    }

    function tampilkan(wadah, kolom, data) {
        if (!data.length) {
            wadah.textContent = 'Tidak ada rincian.';
            return;
        }
        var tabel = document.createElement('table');
        tabel.className = 'table table-sm table-bordered bg-white mb-0';
        tambahBaris(tabel.createTHead(), kolom, 'th', function (k) { return k.judul; });

        var body = tabel.createTBody();
        data.forEach(function (d) {
            tambahBaris(body, kolom, 'td', function (k) { return format(d[k.field], k.tipe); });
        });

        /* Baris total hanya bila ada kolom yang dijumlahkan. */
        if (kolom.some(function (k) { return k.total; })) {
            tambahBaris(tabel.createTFoot(), kolom, 'th', function (k, i) {
                if (k.total) {
                    return format(data.reduce(function (n, d) { return n + Number(d[k.field] || 0); }, 0), k.tipe);
                }
                return i === 0 ? 'Total' : '';
            });
        }
        wadah.textContent = '';
        wadah.appendChild(tabel);
    }

    function muat(config, tr, detail) {
        var wadah = detail.firstChild.firstChild;
        var param = new URLSearchParams(Object.assign({}, config.param, JSON.parse(tr.dataset.param)));

        detail.dataset.status = 'memuat';
        wadah.textContent = 'Memuat...';

        fetch(config.url + '?' + param.toString(), {
            credentials: 'same-origin',
            headers: { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json' }
        }).then(function (res) {
            return res.json();
        }).then(function (res) {
            if (res.status !== 'ok') {
                detail.dataset.status = 'gagal';
                wadah.textContent = res.message || 'Gagal memuat rincian.';
                return;
            }
            tampilkan(wadah, config.kolom, res.data);
            detail.dataset.status = 'selesai';
        }).catch(function () {
            detail.dataset.status = 'gagal';
            wadah.textContent = 'Gagal memuat rincian. Tutup lalu buka lagi untuk mencoba ulang.';
        });
    }

    function buatDetail(tr) {
        var detail = document.createElement('tr');
        var td = document.createElement('td');
        detail.className = 'row-rincian-detail';
        detail.hidden = true;
        td.colSpan = tr.cells.length;
        td.className = 'p-3';
        td.appendChild(document.createElement('div'));
        detail.appendChild(td);
        tr.after(detail);
        return detail;
    }

    function toggle(config, tr) {
        var detail = tr.nextElementSibling;
        if (!detail || !detail.classList.contains('row-rincian-detail')) {
            detail = buatDetail(tr);
        }
        var tampil = detail.hidden;
        detail.hidden = !tampil;
        tr.setAttribute('aria-expanded', tampil ? 'true' : 'false');
        $(tr).find('.fa').toggleClass('fa-chevron-right', !tampil).toggleClass('fa-chevron-down', tampil);

        /* Data cukup diambil sekali; yang gagal dicoba lagi saat dibuka ulang. */
        if (tampil && (!detail.dataset.status || detail.dataset.status === 'gagal')) {
            muat(config, tr, detail);
        }
    }

    document.querySelectorAll('table[data-rincian]').forEach(function (tabel) {
        var config = JSON.parse(tabel.dataset.rincian);
        tabel.querySelectorAll('.row-rincian').forEach(function (tr) {
            tr.addEventListener('click', function () { toggle(config, tr); });
            tr.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') { toggle(config, tr); }
            });
        });
    });
});
