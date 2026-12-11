/**
 *	Cron Reminder Grup — pratinjau dan pengiriman manual ringkasan ke grup.
 *
 *	Pratinjau selalu diminta ke server (`cronreminder/ajaxPratinjau`), tidak
 *	disusun di browser: teks yang tampil di sini harus persis sama dengan yang
 *	akan diterima grup, termasuk urutan dan pemotongan daftarnya.
 *
 *	Pola ajax (csrf_test_name di body, token disegarkan dari `json.csrf`)
 *	mengikuti `reminder-pasien.js` dan modul master lain.
 */

jQuery(document).ready(function () {
	var $pesan = jQuery('#isi_pesan');

	if (!$pesan.length) {
		return;
	}

	var $token = jQuery('input[name=csrf_test_name]');
	var namaToken = $token.attr('name') || 'csrf_test_name';

	var url = {
		pratinjau: base_url + 'cronreminder/ajaxPratinjau',
		kirim: base_url + 'cronreminder/ajaxKirim'
	};

	function tokenSekarang() {
		return $token.val();
	}

	function simpanToken(json) {
		if (json && json.csrf && json.csrf.value) {
			$token.val(json.csrf.value);
		}
	}

	function beriTahu(judul, pesan, ikon) {
		if (typeof Swal === 'undefined') {
			window.alert(pesan);
			return;
		}

		Swal.fire({
			icon: ikon || 'info',
			title: judul,
			text: pesan,
			confirmButtonText: 'OK'
		});
	}

	function muatPratinjau() {
		var $tombol = jQuery('#btn-pratinjau');

		$tombol.prop('disabled', true);

		var data = {};
		data[namaToken] = tokenSekarang();
		data.hari = jQuery('#jendela_hari').val();

		jQuery.ajax({
			url: url.pratinjau,
			type: 'POST',
			dataType: 'json',
			data: data
		}).done(function (json) {
			simpanToken(json);

			if (!json.status) {
				beriTahu('Gagal', json.message || 'Pratinjau tidak bisa dimuat.', 'error');
				return;
			}

			$pesan.text(json.pesan);
			jQuery('#jumlah_pasien').text(Number(json.jumlah).toLocaleString('id-ID'));
			jQuery('#tanggal_tujuan').text(json.tanggal);
		}).fail(function () {
			beriTahu('Gagal', 'Server tidak bisa dihubungi. Coba lagi.', 'error');
		}).always(function () {
			$tombol.prop('disabled', false);
		});
	}

	function gambarRiwayat(daftar) {
		var $tbody = jQuery('#tabel-riwayat tbody');

		$tbody.empty();

		if (!daftar || !daftar.length) {
			$tbody.append(
				'<tr><td colspan="6" class="text-center text-muted py-3">Belum ada pengiriman tercatat.</td></tr>'
			);
			return;
		}

		jQuery.each(daftar, function (_, r) {
			$tbody.append(
				'<tr>' +
				'<td>' + r.tanggal + '</td>' +
				'<td>' + r.waktu + '</td>' +
				'<td>' + r.grup + '</td>' +
				'<td>' + r.pasien + '</td>' +
				'<td>' + r.status + '</td>' +
				'<td>' + r.sumber + '</td>' +
				'</tr>'
			);
		});
	}

	function kirim() {
		var paksa = jQuery('#paksa_kirim').is(':checked');
		var $tombol = jQuery('#btn-kirim');

		var lanjut = function () {
			$tombol.prop('disabled', true);

			var data = {};
			data[namaToken] = tokenSekarang();
			data.hari = jQuery('#jendela_hari').val();
			data.paksa = paksa ? '1' : '0';

			jQuery.ajax({
				url: url.kirim,
				type: 'POST',
				dataType: 'json',
				data: data
			}).done(function (json) {
				simpanToken(json);

				gambarRiwayat(json.riwayat);

				beriTahu(
					json.status ? 'Terkirim' : (json.dilewati ? 'Dilewati' : 'Gagal'),
					json.message || '',
					json.status ? 'success' : (json.dilewati ? 'info' : 'error')
				);
			}).fail(function () {
				beriTahu('Gagal', 'Server tidak bisa dihubungi. Coba lagi.', 'error');
			}).always(function () {
				$tombol.prop('disabled', false);
			});
		};

		var pesan = paksa
			? 'Ringkasan akan dikirim ULANG ke grup, walau hari ini sudah pernah terkirim. Pesan yang sudah masuk grup tidak bisa ditarik. Lanjutkan?'
			: 'Kirim ringkasan pasien ke grup WhatsApp sekarang?';

		if (typeof Swal === 'undefined') {
			if (window.confirm(pesan)) {
				lanjut();
			}
			return;
		}

		Swal.fire({
			icon: 'question',
			title: 'Kirim ke grup?',
			text: pesan,
			showCancelButton: true,
			confirmButtonText: 'Ya, kirim',
			cancelButtonText: 'Batal'
		}).then(function (hasil) {
			if (hasil.isConfirmed) {
				lanjut();
			}
		});
	}

	jQuery('#jendela_hari').on('change', muatPratinjau);
	jQuery('#btn-pratinjau').on('click', muatPratinjau);
	jQuery('#btn-kirim').on('click', kirim);
});
