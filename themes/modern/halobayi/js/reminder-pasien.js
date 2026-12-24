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

	/** Escape teks untuk disisipkan ke HTML Swal (nama pasien bisa memuat &, <, dll.). */
	function escHtml(teks) {
		return String(teks === null || teks === undefined ? '' : teks)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#39;');
	}

	/** Spasi, titik, tanda hubung, dan tanda kurung sering ikut tersalin dari buku telepon. */
	function bersihkanNomorWa(nomor) {
		return String(nomor === undefined || nomor === null ? '' : nomor).replace(/[\s\-\.\(\)]/g, '');
	}

	function nomorValid(nomor) {
		return /^\+?[0-9]{8,15}$/.test(nomor);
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

	function kirim(url, $tombol, tambahan) {
		var data = { id: $tombol.data('id') };

		if (tambahan) {
			jQuery.each(tambahan, function (kunci, nilai) {
				data[kunci] = nilai;
			});
		}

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
		// `.attr()` bukan `.data()`: jQuery mengubah "0812..." menjadi angka
		// sehingga nol di depan hilang.
		var nomorAwal = jQuery.trim($tombol.attr('data-nomor') || '');

		function lanjut(nomor) {
			kirim(urlAksi.wa, $tombol, { nomor_wa: nomor });
		}

		if (typeof Swal === 'undefined') {
			var jawab = window.prompt('Nomor WhatsApp penerima untuk ' + nama + ':', nomorAwal);

			if (jawab === null) {
				return;
			}

			var bersih = bersihkanNomorWa(jawab);

			if (!nomorValid(bersih)) {
				window.alert('Nomor WhatsApp tujuan tidak valid. Gunakan format 08xx atau 628xx.');
				return;
			}

			lanjut(bersih);
			return;
		}

		// Nomor penerima boleh diganti operator (mis. dikirim ke nomor ayah/ibu);
		// awalnya diisi nomor pasien dari data. Validasi di sini supaya salah
		// ketik tertangkap sebelum permintaan dikirim ke gateway.
		Swal.fire({
			title: 'Kirim pengingat WhatsApp?',
			html: 'Pasien: <strong>' + escHtml(nama) + '</strong>',
			input: 'tel',
			inputValue: nomorAwal,
			inputLabel: 'Nomor WhatsApp penerima',
			inputPlaceholder: '08xxxxxxxxxx',
			inputAttributes: { autocomplete: 'off', inputmode: 'tel' },
			showCancelButton: true,
			confirmButtonText: '<i class="fab fa-whatsapp"></i> Kirim',
			confirmButtonColor: '#25D366',
			cancelButtonText: 'Batal',
			reverseButtons: true,
			inputValidator: function (nilai) {
				var bersih = bersihkanNomorWa(nilai);

				if (bersih === '') {
					return 'Nomor WhatsApp tujuan belum diisi.';
				}

				if (!nomorValid(bersih)) {
					return 'Nomor tidak valid. Gunakan format 08xx atau 628xx.';
				}

				return null;
			}
		}).then(function (hasil) {
			if (hasil.isConfirmed) {
				lanjut(bersihkanNomorWa(hasil.value));
			}
		});
	});

	$tabel.on('click', '.js-tandai', function () {
		var $tombol = jQuery(this);
		var nama = $tombol.data('nama');

		tanya(
			'Tandai sudah dihubungi?',
			'<strong>' + escHtml(nama) + '</strong> akan ditandai sudah dihubungi (tanpa mengirim pesan).',
			'Ya, tandai',
			function () { kirim(urlAksi.tandai, $tombol); }
		);
	});

	$tabel.on('click', '.js-batal', function () {
		var $tombol = jQuery(this);
		var nama = $tombol.data('nama');

		tanya(
			'Batalkan tanda?',
			'Tanda tindak lanjut untuk <strong>' + escHtml(nama) + '</strong> akan dihapus, sehingga pasien kembali masuk daftar "belum dihubungi".',
			'Ya, batalkan',
			function () { kirim(urlAksi.batal, $tombol); }
		);
	});
});
