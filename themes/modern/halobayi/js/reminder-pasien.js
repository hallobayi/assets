/**
 *	Reminder Pasien — tabel server-side + aksi tindak lanjut.
 *
 *	Tabel memakai DataTables server-side: baris diambil dari
 *	`reminderpasien/ajaxData` per halaman, dengan kolom yang didefinisikan di
 *	view (`#dataTables-column`). Sesudah satu aksi berhasil, tabel dimuat ulang
 *	dan angka kartu ringkasan diperbarui dari balasan server — bukan dihitung
 *	ulang di browser, supaya angka di layar selalu sama dengan isi database.
 *
 *	Pola ajax (csrf_test_name dikirim di body, token disegarkan dari
 *	`json.csrf`) mengikuti modul master lain, mis. `obat.js`.
 */

jQuery(document).ready(function () {
	var $tabel = jQuery('#tabel-reminder');

	if (!$tabel.length) {
		return;
	}

	var $token = jQuery('input[name=csrf_test_name]');
	var namaToken = $token.attr('name') || 'csrf_test_name';
	var tokenHash = $token.val() || '';

	var kolom = JSON.parse(jQuery('#dataTables-column').html());
	var urlData = jQuery('#dataTables-url').text();

	var urlAksi = {
		wa: base_url + 'reminderpasien/ajaxKirimWa',
		tandai: base_url + 'reminderpasien/ajaxTandai',
		batal: base_url + 'reminderpasien/ajaxBatalTandai'
	};

	var tabel = $tabel.DataTable({
		processing: true,
		serverSide: true,
		ajax: {
			url: urlData,
			type: 'POST',
			data: function (d) {
				d[namaToken] = $token.val() || tokenHash;
			},
			dataSrc: function (json) {
				// Token acak: nilai dari render halaman tidak boleh dipakai
				// berkali-kali tanpa pembaruan.
				if (json.csrf && json.csrf.value) {
					tokenHash = json.csrf.value;
					$token.val(tokenHash);
				}

				return json.data || [];
			}
		},
		columns: kolom,
		order: [[2, 'asc']],
		pageLength: 10,
		columnDefs: [
			{ targets: [6], orderable: false }
		],
		language: {
			processing: 'Memuat data...',
			search: 'Cari:',
			searchPlaceholder: 'nama / No. RM',
			lengthMenu: 'Tampilkan _MENU_ data',
			info: 'Menampilkan _START_–_END_ dari _TOTAL_ data',
			infoEmpty: 'Tidak ada data',
			infoFiltered: '(disaring dari _MAX_ data)',
			zeroRecords: 'Tidak ada pasien yang cocok',
			emptyTable: 'Belum ada rencana datang kembali',
			paginate: { previous: '&laquo;', next: '&raquo;' }
		},
		initComplete: function () {
			// Server-side: kirim kata kunci saat Enter, bukan tiap ketikan.
			var $cari = jQuery('.dataTables_filter input');
			$cari.unbind();
			$cari.bind('keyup', function (e) {
				if (e.keyCode === 13) {
					tabel.search(this.value).draw();
				}
			});
		}
	});

	function angka(nilai) {
		return (Number(nilai) || 0).toLocaleString('id-ID');
	}

	function perbaruiRingkasan(ringkasan) {
		if (!ringkasan) {
			return;
		}

		jQuery('#stat-total').text(angka(ringkasan.total));
		jQuery('#stat-mendesak').text(angka(ringkasan.mendesak));
		jQuery('#stat-minggu').text(angka(ringkasan.minggu));
		jQuery('#stat-belum').text(angka(ringkasan.belum));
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

	function tanya(judul, pesan, labelYa, lanjut) {
		if (typeof Swal === 'undefined') {
			if (window.confirm(pesan)) {
				lanjut();
			}
			return;
		}

		Swal.fire({
			icon: 'question',
			title: judul,
			html: pesan,
			showCancelButton: true,
			confirmButtonText: labelYa,
			cancelButtonText: 'Batal',
			reverseButtons: true
		}).then(function (hasil) {
			if (hasil.isConfirmed) {
				lanjut();
			}
		});
	}

	function kirim(url, $tombol) {
		var data = { id: $tombol.data('id') };
		data[namaToken] = jQuery('input[name=csrf_test_name]').val() || tokenHash;

		$tombol.prop('disabled', true);

		jQuery.ajax({ url: url, type: 'POST', dataType: 'json', data: data })
			.done(function (resp) {
				if (resp && resp.status) {
					perbaruiRingkasan(resp.ringkasan);
					tabel.ajax.reload(null, false);

					if (typeof Swal === 'undefined') {
						window.alert(resp.message);
					} else {
						Swal.fire({
							icon: 'success',
							title: 'Berhasil',
							text: resp.message,
							timer: 1800,
							showConfirmButton: false
						});
					}
				} else {
					beriTahu('Gagal', (resp && resp.message) || 'Permintaan gagal diproses.', 'error');
				}
			})
			.fail(function (xhr) {
				// CSRF yang ditolak dijawab dengan redirect, bukan JSON — yang
				// sampai ke browser adalah halaman HTML.
				var kedaluwarsa = xhr.status === 0 || xhr.status === 302 || xhr.status === 303;

				beriTahu(
					'Gagal',
					kedaluwarsa
						? 'Sesi halaman sudah kedaluwarsa. Muat ulang halaman ini.'
						: 'Gagal menghubungi server (' + xhr.status + '). Coba lagi.',
					'error'
				);
			})
			.always(function (xhr) {
				if (xhr && typeof xhr.getResponseHeader === 'function') {
					var tokenBaru = xhr.getResponseHeader('X-CSRF-TOKEN');
					if (tokenBaru) {
						tokenHash = tokenBaru;
						jQuery('input[name=csrf_test_name]').val(tokenBaru);
					}
				}

				$tombol.prop('disabled', false);
			});
	}

	$tabel.on('click', '.js-wa', function () {
		var $tombol = jQuery(this);
		var nama = $tombol.data('nama');

		tanya(
			'Kirim pengingat WhatsApp?',
			'Pesan pengingat akan dikirim ke <strong>' + nama + '</strong> lewat WhatsApp Gateway.',
			'Ya, kirim',
			function () { kirim(urlAksi.wa, $tombol); }
		);
	});

	$tabel.on('click', '.js-tandai', function () {
		var $tombol = jQuery(this);
		var nama = $tombol.data('nama');

		tanya(
			'Tandai sudah dihubungi?',
			'<strong>' + nama + '</strong> akan ditandai sudah dihubungi (tanpa mengirim pesan).',
			'Ya, tandai',
			function () { kirim(urlAksi.tandai, $tombol); }
		);
	});

	$tabel.on('click', '.js-batal', function () {
		var $tombol = jQuery(this);
		var nama = $tombol.data('nama');

		tanya(
			'Batalkan tanda?',
			'Tanda tindak lanjut untuk <strong>' + nama + '</strong> akan dihapus, sehingga pasien kembali masuk daftar "belum dihubungi".',
			'Ya, batalkan',
			function () { kirim(urlAksi.batal, $tombol); }
		);
	});
});
