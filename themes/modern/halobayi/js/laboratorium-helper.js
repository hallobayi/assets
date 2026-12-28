/**
 * Helper Modul Laboratorium
 * Format otomatis kode_tindakan: "LAB_nama tindakan das" -> "LAB_NAMA_TINDAKAN_DAS"
 * Memakai event delegation karena form GroceryCrud dimuat via AJAX.
 */
(function () {
    var PREFIX = 'LAB_';
    var SELECTOR = 'input[name="kode_tindakan"]';

    /* Prefix mengikuti atribut data-prefix bila ada (mis. PKT_ untuk paket). */
    function prefixUntuk(el) {
        var p = (el && el.getAttribute && el.getAttribute('data-prefix')) || PREFIX;
        p = String(p).toUpperCase().replace(/[^A-Z0-9_]/g, '');
        if (p === '') { return PREFIX; }
        return p.slice(-1) === '_' ? p : p + '_';
    }

    function formatKode(value, prefix) {
        prefix = prefix || PREFIX;
        var v = String(value || '')
            .toUpperCase()
            .replace(/[\s-]+/g, '_')
            .replace(/[^A-Z0-9_]/g, '')
            .replace(/_+/g, '_');
        if (v.indexOf(prefix) !== 0) {
            v = prefix + v.replace(/^_+/, '');
        }
        return v;
    }

    function isTarget(el) {
        return el && el.matches && el.matches(SELECTOR) && !el.readOnly;
    }

    document.addEventListener('input', function (e) {
        var el = e.target;
        if (!isTarget(el)) { return; }
        var v = formatKode(el.value, prefixUntuk(el));
        if (v !== el.value) { el.value = v; }
    });

    document.addEventListener('focusout', function (e) {
        var el = e.target;
        if (!isTarget(el)) { return; }
        var prefix = prefixUntuk(el);
        var v = formatKode(el.value, prefix);
        if (v.length > prefix.length) { v = v.replace(/_+$/, ''); }
        el.value = v;
    });

    document.addEventListener('focusin', function (e) {
        var el = e.target;
        if (!isTarget(el)) { return; }
        if (el.value.trim() === '') { el.value = prefixUntuk(el); }
    });
})();

/* ================================================================
 * Hitung otomatis Harga Paket dari Harga Normal & Diskon (%)
 * Form tambah paket (GroceryCrud) dimuat via AJAX, jadi pakai
 * event delegation pada document.
 * ================================================================ */
(function () {
    function angka(el) {
        if (!el) { return 0; }
        var n = parseInt(String(el.value || '').replace(/[^0-9]/g, ''), 10);
        return isNaN(n) ? 0 : n;
    }

    function hitungHargaPaket() {
        var normal = document.getElementById('field-harga_normal');
        var diskon = document.getElementById('field-diskon_persen');
        var paket  = document.getElementById('field-harga_paket');
        if (!normal || !paket) { return; }

        var hNormal = angka(normal);
        var d = Math.min(100, Math.max(0, parseInt(diskon && diskon.value ? diskon.value : '0', 10) || 0));
        var hasil = Math.round(hNormal - (hNormal * d / 100));
        paket.value = hasil > 0 ? String(hasil) : (hNormal > 0 ? '0' : '');
    }

    document.addEventListener('input', function (e) {
        var id = e.target && e.target.id;
        if (id === 'field-harga_normal' || id === 'field-diskon_persen') {
            hitungHargaPaket();
        }
    });
})();

/* ================================================================
 * Modal Komponen Pemeriksaan
 * Dipanggil oleh setActionButton: javascript:bukaKomponenModal(url)
 * Konten dimuat via AJAX (partial view tanpa layout).
 * ================================================================ */
(function () {
    var MODAL_ID = 'modal-komponen-lab';

    /* Buat modal sekali saja saat DOM siap */
    function injectModal() {
        if (document.getElementById(MODAL_ID)) { return; }
        var html =
            '<div class="modal fade" id="' + MODAL_ID + '" tabindex="-1" aria-labelledby="' + MODAL_ID + '-label" aria-hidden="true">' +
            '  <div class="modal-dialog modal-xl modal-dialog-scrollable">' +
            '    <div class="modal-content">' +
            '      <div class="modal-header py-2 bg-light">' +
            '        <h6 class="modal-title mb-0" id="' + MODAL_ID + '-label">' +
            '          <i class="fa fa-flask me-2 text-info"></i>Komponen Pemeriksaan' +
            '        </h6>' +
            '        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>' +
            '      </div>' +
            '      <div class="modal-body p-3" id="' + MODAL_ID + '-body">' +
            '        <div class="text-center py-5 text-muted">' +
            '          <i class="fa fa-spinner fa-spin fa-2x"></i><br><small>Memuat...</small>' +
            '        </div>' +
            '      </div>' +
            '    </div>' +
            '  </div>' +
            '</div>';
        document.body.insertAdjacentHTML('beforeend', html);
    }

    /* Fungsi global dipanggil dari href setActionButton */
    window.bukaKomponenModal = function (url) {
        injectModal();

        var modalEl = document.getElementById(MODAL_ID);
        var $body   = $('#' + MODAL_ID + '-body');

        /* Reset isi & tampilkan spinner */
        $body.html(
            '<div class="text-center py-5 text-muted">' +
            '<i class="fa fa-spinner fa-spin fa-2x"></i><br><small>Memuat...</small></div>'
        );

        /* Tampilkan modal (BS5 native atau jQuery adapter) */
        if (window.bootstrap && typeof bootstrap.Modal !== 'undefined') {
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
        } else if (window.jQuery && typeof jQuery.fn.modal === 'function') {
            $('#' + MODAL_ID).modal('show');
        }

        /* Muat konten partial via AJAX */
        $.ajax({
            url         : url,
            type        : 'GET',
            headers     : { 'X-Requested-With': 'XMLHttpRequest' },
            success     : function (html) {
                $body.html(html);
            },
            error       : function (xhr) {
                var msg = xhr.status === 404
                    ? 'Tindakan tidak ditemukan.'
                    : 'Gagal memuat data (HTTP ' + xhr.status + ').';
                $body.html(
                    '<div class="alert alert-danger m-3"><i class="fa fa-exclamation-triangle me-1"></i>' + msg + '</div>'
                );
            }
        });
    };

    /* Pastikan modal terinjeksi sejak awal */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injectModal);
    } else {
        injectModal();
    }
})();

/* ================================================================
 * Modal Tindakan Paket
 * Dipanggil oleh setActionButton di menu Master Paket Lab:
 * javascript:bukaPaketModal(url) -> GET lab/tindakan-paket/{kode}
 * ================================================================ */
(function () {
    var MODAL_ID = 'modal-paket-lab';

    function injectModal() {
        if (document.getElementById(MODAL_ID)) { return; }
        var html =
            '<div class="modal fade" id="' + MODAL_ID + '" tabindex="-1" aria-labelledby="' + MODAL_ID + '-label" aria-hidden="true">' +
            '  <div class="modal-dialog modal-xl modal-dialog-scrollable">' +
            '    <div class="modal-content">' +
            '      <div class="modal-header py-2 bg-light">' +
            '        <h6 class="modal-title mb-0" id="' + MODAL_ID + '-label">' +
            '          <i class="fa fa-flask me-2 text-info"></i>Tindakan Paket' +
            '        </h6>' +
            '        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>' +
            '      </div>' +
            '      <div class="modal-body p-3" id="' + MODAL_ID + '-body">' +
            '        <div class="text-center py-5 text-muted">' +
            '          <i class="fa fa-spinner fa-spin fa-2x"></i><br><small>Memuat...</small>' +
            '        </div>' +
            '      </div>' +
            '    </div>' +
            '  </div>' +
            '</div>';
        document.body.insertAdjacentHTML('beforeend', html);
    }

    window.bukaPaketModal = function (url) {
        injectModal();

        var modalEl = document.getElementById(MODAL_ID);
        var $body   = $('#' + MODAL_ID + '-body');

        $body.html(
            '<div class="text-center py-5 text-muted">' +
            '<i class="fa fa-spinner fa-spin fa-2x"></i><br><small>Memuat...</small></div>'
        );

        if (window.bootstrap && typeof bootstrap.Modal !== 'undefined') {
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
        } else if (window.jQuery && typeof jQuery.fn.modal === 'function') {
            $('#' + MODAL_ID).modal('show');
        }

        $.ajax({
            url     : url,
            type    : 'GET',
            headers : { 'X-Requested-With': 'XMLHttpRequest' },
            success : function (html) {
                $body.html(html);
            },
            error   : function (xhr) {
                var msg = xhr.status === 404
                    ? 'Paket tidak ditemukan.'
                    : 'Gagal memuat data (HTTP ' + xhr.status + ').';
                $body.html(
                    '<div class="alert alert-danger m-3"><i class="fa fa-exclamation-triangle me-1"></i>' + msg + '</div>'
                );
            }
        });
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injectModal);
    } else {
        injectModal();
    }
})();
