$().ready(function(){

    /* Field Jasa Dokter*/
    var rupiahDokter = document.getElementById('field-jasa_dokter');
    var rupiahDokterFormat = document.getElementById('field-jasa_dokter_format');

    rupiahDokter.addEventListener('keyup', function(e)
    {
        rupiahDokter.value = this.value;
        rupiahDokterFormat.value = formatRupiah(this.value, 'Rp. ');
    });

    /* Field Jasa Klinik*/
    var rupiahKlinik = document.getElementById('field-jasa_klinik');
    var rupiahKlinikFormat = document.getElementById('field-jasa_klinik_format');

    rupiahKlinik.addEventListener('keyup', function(e)
    {
        rupiahKlinik.value = this.value;
        rupiahKlinikFormat.value = formatRupiah(this.value, 'Rp. ');
    });

    var rupiahTotal = document.getElementById('field-total');
    $('#field-jasa_dokter, #field-jasa_klinik').on('input change', function(){
        rupiahTotal.value = (parseInt(rupiahDokter.value) || 0) + (parseInt(rupiahKlinik.value) || 0);
    });

    /* Cek unik kode_tindakan real-time */
    var kodeInput = document.getElementById('field-kode_tindakan');
    var kodeFeedback = document.getElementById('kode_tindakan_feedback');
    if (kodeInput && kodeFeedback) {
        var timer = null;
        var cekUrl = kodeInput.getAttribute('data-cek-url');

        // Ambil CSRF token dari global session (ditanam di footer.php).
        var sesi = window.SIMHAI_SESSION || {};
        var csrfHash = sesi.csrfHash || '';
        var csrfName = sesi.csrfName || 'csrf_test_name';

        kodeInput.addEventListener('input', function () {
            var val = this.value.trim();

            clearTimeout(timer);

            if (val === '') {
                kodeFeedback.innerHTML = '';
                kodeFeedback.className = 'form-text small';
                return;
            }

            // Validasi format lokal dulu: huruf besar, angka, underscore.
            if (!/^[A-Z0-9_]+$/.test(val)) {
                kodeFeedback.innerHTML = 'Hanya huruf besar, angka, dan underscore (_).';
                kodeFeedback.className = 'form-text small text-danger';
                return;
            }

            // Wajib mengandung underscore.
            if (val.indexOf('_') === -1) {
                kodeFeedback.innerHTML = 'Kode wajib mengandung karakter underscore (_).';
                kodeFeedback.className = 'form-text small text-danger';
                return;
            }

            kodeFeedback.innerHTML = 'Memeriksa ketersediaan...';
            kodeFeedback.className = 'form-text small text-muted';

            timer = setTimeout(function () {
                var body = new FormData();
                body.append('kode', val);
                body.append(csrfName, csrfHash);

                fetch(cekUrl, {
                    method: 'POST',
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        'X-CSRF-TOKEN': csrfHash
                    },
                    body: body
                })
                .then(function (res) {
                    // Rotasi token: ambil hash baru dari header respons.
                    var newToken = res.headers.get('X-CSRF-TOKEN');
                    if (newToken) {
                        csrfHash = newToken;
                        if (sesi) sesi.csrfHash = newToken;
                    }
                    return res.json();
                })
                .then(function (data) {
                    if (data.exists) {
                        kodeFeedback.innerHTML = data.message;
                        kodeFeedback.className = 'form-text small text-danger';
                    } else {
                        kodeFeedback.innerHTML = data.message;
                        kodeFeedback.className = 'form-text small text-success';
                    }
                })
                .catch(function () {
                    kodeFeedback.innerHTML = 'Gagal memeriksa kode. Coba lagi.';
                    kodeFeedback.className = 'form-text small text-warning';
                });
            }, 400);
        });
    }

});
