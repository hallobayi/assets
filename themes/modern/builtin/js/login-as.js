/**
 * JS modul Login Sebagai (`login-as`).
 *
 * - Menginisialisasi DataTables server-side daftar pengguna.
 * - Meminta konfirmasi sebelum berpindah akun (form .form-login-as).
 */
jQuery(document).ready(function () {

    if ($('#table-result').length) {
        var tokenHash = $("input[name=csrf_test_name]").val();
        var column = $.parseJSON($('#dataTables-column').html());
        var url = $('#dataTables-url').text();

        var settings = {
            "processing": true,
            "serverSide": true,
            "scrollX": true,
            "ajax": {
                "url": url,
                "type": "POST",
                "data": { 'csrf_test_name': tokenHash }
            },
            "columns": column
        };

        var addSetting = $('#dataTables-setting');
        if (addSetting.length > 0) {
            var extra = $.parseJSON(addSetting.html());
            for (var k in extra) {
                settings[k] = extra[k];
            }
        }

        $('#table-result').DataTable(settings);
    }

    // Konfirmasi sebelum mengganti sesi menjadi pengguna lain.
    // Delegasi ke document supaya tetap bekerja setelah DataTables menggambar ulang baris.
    $(document).on('submit', '.form-login-as', function (e) {
        e.preventDefault();

        var form = this;
        var nama = $(form).data('nama') || '';

        if (typeof Swal === 'undefined') {
            if (window.confirm('Login sebagai ' + nama + '?')) {
                form.submit();
            }
            return;
        }

        Swal.fire({
            title: 'Login sebagai ' + nama + '?',
            html: 'Anda akan memakai hak akses pengguna ini.'
                + '<br><small class="text-muted">Sesi admin tetap tersimpan dan dapat dikembalikan kapan saja.</small>',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Ya, login sebagai',
            cancelButtonText: 'Batal',
            confirmButtonColor: '#0d6efd',
            reverseButtons: true
        }).then(function (hasil) {
            if (hasil.isConfirmed) {
                form.submit();
            }
        });
    });
});
