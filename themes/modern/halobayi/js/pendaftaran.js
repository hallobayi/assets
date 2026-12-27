/**
 * 	Developed by : Muchamad Desta Fadilah a.ka. topidesta
 *	Website		 : https://topidesta.my.id
 *	Year		 : 2023-2024
 *  Description  : [TODO]
 */

jQuery(document).ready(function () {
  /* source: https://stackoverflow.com/a/67184094*/
  var tokenHash = $("input[name=csrf_test_name]").val(); /*console.log(tokenHash)*/

  if ($(".select2").length > 0) {
    $(".cabang").attr("required", "required");
    $(".nik_dokter").attr("required", "required");

    $(".jadwal_dokter, .nik_dokter").prop("disabled", true);

    /* Layanan memakai <select multiple name="layanan[]">, jadi select2 perlu
       closeOnSelect:false supaya dropdown tidak menutup sendiri tiap kali satu
       layanan dipilih. Untuk select tunggal opsinya tetap seperti semula. */
    $(".select2, .cabang").each(function () {
      const multi = $(this).prop("multiple");

      $(this)
        .select2({
          placeholder: multi ? "Pilih satu atau lebih layanan" : "Select an option",
          theme: "bootstrap-5",
          allowClear: !multi,
          closeOnSelect: !multi,
        })
        .on("select2:opening", function (e) {
          $(this)
            .data("select2")
            .$dropdown.find(":input.select2-search__field")
            .attr("placeholder", "Ketik atau Klik Pilihan")
            .focus();
        });
    });
  }

  let dataTablesPendaftaran = "";
  const column =
    typeof $("#pendaftaran-column").html() === "string"
      ? $.parseJSON($("#pendaftaran-column").html())
      : {};
  let url = $("#pendaftaran-url").text();

  var cabang = document.getElementById("cabang");

  /* Kartu statistik ikut filter pencarian: getDataPendaftar() sudah mengirim
     hasil hitungTotalPendaftaran() di JSON yang sama dengan data tabel.*/
  const formatPersen = (nilai) =>
    (nilai > 0 ? "+" : "") + (Number(nilai) || 0) + "% ";
  const formatRupiah = (nilai) =>
    "Rp." + Math.round(Number(nilai) || 0).toLocaleString("id-ID");

  const updateStatistik = (json) => {
    if (!json || json.totalPasien === undefined) return;

    $("#total-pasien").text(json.totalPasien);
    $("#persentase-pasien").text(formatPersen(json.persentasePasien));
    $("#total-fee-dokter").text(formatRupiah(json.totalFeeDokter));
    $("#persentase-fee-dokter").text(formatPersen(json.persentaseFeeDokter));
    $("#total-fee-klinik").text(formatRupiah(json.totalFeeKlinik));
    $("#persentase-fee-klinik").text(formatPersen(json.persentaseFeeKlinik));
    $("#total-dokter").text(json.totalDokter);
    $("#persentase-dokter").text(formatPersen(json.persentaseDokter));
  };

  const settings = {
    processing: true,
    serverSide: true,
    scrollX: true,
    ajax: {
      url: url,
      type: "POST",
      /* Kirim CSRF via header agar tidak konflik dengan double hidden input di halaman*/
      /* CI4 sudah support: Config\Security::$headerName = 'X-CSRF-TOKEN'*/
      beforeSend: function (xhr) {
        xhr.setRequestHeader("X-CSRF-TOKEN", tokenHash);
      },
      data: function (d) {
        d.lokasi = cabang.value;
        d.startDate = $("input[name=startDate]").val();
        d.endDate = $("input[name=endDate]").val();
        d.nik = $("input[name=nik]").val();
      },
      xhr: function () {
        var xhr = $.ajaxSettings.xhr();
        /* Update tokenHash dari response header setelah setiap request (termasuk error)*/
        /* agar request DataTables berikutnya tidak 403 (tokenRandomize = true)*/
        xhr.addEventListener("readystatechange", function () {
          if (this.readyState === 4) {
            var newToken = this.getResponseHeader("X-CSRF-TOKEN");
            if (newToken) {
              tokenHash = newToken;
              $("input[name=csrf_test_name]").val(tokenHash);
            }
          }
        });
        return xhr;
      },
      dataSrc: function (json) {
        /* Update tokenHash dari JSON response jika ada (fallback)*/
        if (json.csrf && json.csrf.value) {
          tokenHash = json.csrf.value;
          $("input[name=csrf_test_name]").val(tokenHash);
        }
        updateStatistik(json);
        return json.data ?? [];
      },
    },
    order: [3, "desc"],
    oLanguage: {
      sLengthMenu: "_MENU_ records per page",
      sSearch: "Cari <span style='color:#F00;'>(Tekan Enter)</span>: _INPUT_",
    },
    columns: typeof column === "object" ? column : "",
    initComplete: function (settings, json) {
      /* source: https://stackoverflow.com/a/30937415*/
      $(".dataTables_filter input").unbind();
      $(".dataTables_filter input").bind("keyup", function (e) {
        if (e.keyCode == 13) {
          dataTablesPendaftaran.search(this.value).draw();
        }
      });
    },
    fnRowCallback: function (nRow, aoData, c) {
      /*console.log("nRow:", nRow, "\naoData:", aoData, "\naoKolom:", c);*/

      /* Kolom "Pasien"*/
      $("td", nRow)
        .eq(1)
        .html(
          "<b>" +
            aoData["nama_pasien"] +
            ' </b><i style="color: #28c0e5" class="fa fa-venus"></i><br/><span class="label label-success">NIK: ' +
            aoData["HC_pasien#nik"] +
            '</span><br/><span class="label label-success">WA: ' +
            aoData["nomorhp"] +
            "</span>",
          nRow,
        )
        .css("color", "#da8d5e")
        .css("font-weight", "Bold");

      /* Kolom RM*/
      $("td", nRow)
        .eq(2)
        .html(
          '<b><i style="color: rgba(235, 75, 176, 1) !important" class="fa-solid fa-server"></i> ' +
            aoData["HC_pasien#nomor_rm"] +
            '</b><br /><i style="color: rgba(235, 75, 176, 1) !important" class="fa-solid fa-bars"></i><span class="label label-success"> ' +
            aoData["no_reg"] +
            '</span><br /><i style="color: rgba(235, 75, 176, 1) !important" class="fa-solid fa-user-pen"></i><span class="label label-success"> ' +
            aoData["user_input"] +
            "</span>",
          nRow,
        );

      /* Kolom "Dokter"*/
      $("td", nRow)
        .eq(4)
        .html(
          '<b><i style="color: #00a65a !important" class="fa-solid fa-user-doctor"></i> ' +
            aoData["HC_pegawai#nama_pegawai"] +
            '</b><br /><i style="color: #00a65a !important" class="fa-solid fa-building"></i><span class="label label-success"> ' +
            aoData["nama_cabang"] +
            '</span><br /><i style="color: #00a65a !important" class="fa-solid fa-dollar"></i><span class="label label-success"> ' +
            aoData["nama_carabayar"] +
            "</span>",
          nRow,
        );

      /* Kolom Tgl Masuk*/
      $("td", nRow)
        .eq(3)
        .html(
          '<b><i style="color: #024e2cff !important" class="fa-solid fa-arrow-up"></i> ' +
            aoData["tgl_masuk"] +
            '</b><br /><i style="color: #024e2cff !important" class="fa-solid fa-arrow-down"></i><span class="label label-success"> ' +
            (aoData["tgl_selesai"] || "Masih Periksa") +
            "</span>",
          nRow,
        );

      /* Kolom Status*/
      $("td", nRow)
        .eq(5)
        .html(
          '<b><i style="color: #024e2cff !important" class="fa-solid fa-stethoscope"></i> ' +
            aoData["status_layanan"] +
            '</b><br /><i style="color: #024e2cff !important" class="fa-solid fa-credit-card"></i><span class="label label-success"> ' +
            (aoData["status_bayar"] || "Belum Bayar") +
            "</span>",
          nRow,
        );
    },
  };

  dataTablesPendaftaran = $("#tabel-pendaftaran").DataTable(settings);
  dataTablesPendaftaran.columns.adjust().draw();

  /* Detail pengiriman SatuSehat per no_reg: diambil saat diklik (join
     pendaftaran -> satusehat_kirim, termasuk kolom pesan). */
  $(document)
    .off("click.detailSatusehat")
    .on("click.detailSatusehat", ".btn-detail-satusehat", function (e) {
      e.preventDefault();
      var noReg = String($(this).data("no-reg") || "");
      var dialog = bootbox.dialog({
        title: "Status SatuSehat — No. Reg " + $("<div>").text(noReg).html(),
        message:
          '<div class="text-center text-secondary"><div class="spinner-border"></div></div>',
        buttons: {
          tutup: { label: "Tutup", className: "btn-secondary" },
        },
      });
      dialog.find(".modal-dialog").css("max-width", "880px");

      $.get(base_url + "pendaftaran/ajaxDetailSatusehat", { no_reg: noReg })
        .done(function (html) {
          dialog.find(".bootbox-body").html(html);
        })
        .fail(function (xhr) {
          dialog
            .find(".bootbox-body")
            .html(
              '<div class="alert alert-danger mb-0">Detail SatuSehat gagal dimuat (' +
                xhr.status +
                ").</div>",
            );
        });
    });

  $("#form-pendaftaran").submit(function (e) {
    e.preventDefault(); /* avoid to execute the actual submit of the form.*/

    let startDate = $("#startDate").val();
    let endDate = $("#endDate").val();
    let lokasi = $("#cabang :selected").val();
    let nik = $("#nik").val();

    settings.ajax.url =
      base_url +
      "pendaftaran/getDataPendaftar?startDate=" +
      startDate +
      "&endDate=" +
      endDate +
      "&lokasi=" +
      lokasi +
      "&nik=" +
      nik;
    dataTablesPendaftaran.destroy();
    len = $("#tabel-pendaftaran").find("thead").find("th").length;
    $("#tabel-pendaftaran")
      .find("tbody")
      .html(
        "<tr>" +
          '<td colspan="' +
          len +
          '" class="text-center">Loading data...</td>' +
          "</tr>",
      );
    dataTablesPendaftaran = $("#tabel-pendaftaran").DataTable(settings);
  });

  const klikDetail = (id) => {
    $bootbox = bootbox.dialog({
      title: "Konfirmasi Kehadiran",
      message:
        '<div class="text-center text-secondary"><div class="spinner-border"></div></div>',
      buttons: {
        cancel: {
          label: "Cancel",
        },
        success: {
          label: "Submit",
          className: "btn-success submitJanjian",
          callback: function () {
            $bootbox.find(".alert").remove();
            $button_submit.prepend(
              '<i class="fas fa-circle-notch fa-spin me-2 fa-lg"></i>',
            );
            $button.prop("disabled", true);

            /* Submit Form Janjian*/
            form = $bootbox.find("form")[0];
            $.ajax({
              type: "POST",
              url: base_url + "pendaftaran/updateKehadiran",
              data: new FormData(form),
              processData: false,
              contentType: false,
              dataType: "json",
              success: function (data) {
                console.log(data);

                $bootbox.modal("hide");
                if (data.message.status == "ok") {
                  const Toast = Swal.mixin({
                    toast: true,
                    position: "top-end",
                    showConfirmButton: false,
                    timer: 2500,
                    timerProgressBar: true,
                    iconColor: "white",
                    customClass: {
                      popup: "bg-success text-light toast p-2",
                    },
                    didOpen: (toast) => {
                      toast.addEventListener("mouseenter", Swal.stopTimer);
                      toast.addEventListener("mouseleave", Swal.resumeTimer);
                    },
                  });
                  Toast.fire({
                    html: '<div class="toast-content"><i class="far fa-check-circle me-2"></i> Data berhasil diupdate!</div>',
                  });

                  /* Load Ajax Datatables*/
                  /* TODO: Masih ada Bugs CSRF Nyangkut*/
                  /* settingsPerjanjian.ajax.url = data.message.urlAjax;*/
                  /* dataTablesPerjanjian.destroy();*/
                  /* len = $('#tabel-perjanjian').find('thead').find('th').length;*/
                  /* $('#tabel-perjanjian').find('tbody').html('<tr>' + '<td colspan="' + len + '" class="text-center">Loading data...</td>' + '</tr>');*/
                  /* dataTablesPerjanjian = $('#tabel-perjanjian').DataTable(settingsPerjanjian);*/
                  /* dataTablesPerjanjian.draw();*/

                  location.reload();
                } else {
                  show_alert("Error !!!", data.message.message, "error");
                }
              },
              error: function (xhr) {
                show_alert("Error !!!", xhr.responseText, "error");
                console.log(xhr.responseText);
              },
            });
            return false;
          },
        },
      },
    });

    $bootbox.find(".modal-dialog").css("max-width", "500px");
    var $button = $bootbox.find("button").prop("disabled", true);
    var $button_submit = $bootbox.find("button.submitJanjian");

    $.get(
      base_url + "pendaftaran/ajaxKlikDetailKonfirmasiKehadiran?no_reg=" + id,
      function (html) {
        $button.prop("disabled", false);
        $bootbox.find(".modal-body").empty().append(html);
      },
    );
  };

  /* Add Anak*/
  $("#add-row").on("click", function () {
    $source = $(this).parent().parent();
    $container = $source.parent();
    $clone = $source.clone();
    $clone.find("input").val("");
    $clone
      .find("a")
      .removeAttr("class")
      .addClass("btn btn-danger delete-row")
      .removeAttr("id")
      .find("i")
      .removeAttr("class")
      .addClass("fas fa-times");

    /* Find DIV row before submit and text muted*/
    index = $container.children().length - 1 - 1;
    console.log(index);
    $last = $container.children().eq(index);

    $clone.insertAfter($last);
  });

  $("#form-container").on("click", ".delete-row", function () {
    $(this).parent().parent().remove();
  });

  function generate_options(json) {
    options = "";
    $.each(json, function (i, v) {
      options += '<option value="' + i + '">' + v + "</option>";
    });

    return options;
  }

  function set_caraMasuk($elm, terpilih) {
    let $next_option = "";
    let $caraMasuk = "";
    let urlCaraMasuk = "";
    const value = $elm.val();

    if ($elm.hasClass("prosedur_masuk")) {
      $caraMasuk = $(".cara_masuk").prop("disabled", true);
      $next_option = $(".cara_masuk");
      urlCaraMasuk = "pendaftaran/ajaxCaraMasuk?id=" + encodeURIComponent(value || "");
    }

    if (!$next_option || !$caraMasuk) {
      return false;
    }

    $spinner = $(
      '<div class="spinner-border spinner-border-md" role="status" style="width: 1.5rem; height: 1.5rem; position:absolute; right: -27px; top:5px"></div>',
    );

    $wrapper = $("<div>").css("position", "relative");
    $wrapper.insertAfter($next_option);
    $wrapper.append($spinner);

    $.getJSON(base_url + urlCaraMasuk, function (data) {
      console.log("ff", data);
      new_options = generate_options(data);
      $caraMasuk.each(function (i, elm) {
        $elm = $(elm);
        teks = "-- Pilih Prosedure --";
        if ($elm.hasClass("cara_masuk")) {
          teks = "-- Pilih Cara Masuk --";
        }

        if (i == 0) {
          $elm.prop("disabled", false);
        }
        $elm
          .empty()
          .append(new_options)
          .prepend('<option value="">' + teks + "</option>")
          .val(terpilih || "")
          .trigger("change.select2");
        $wrapper.remove();
      });
    });
  }

  /* Form pendaftaran: Lokasi -> Dokter -> Jadwal. Halaman list juga memakai
     .cabang sebagai filter, tapi tidak punya dropdown dokter dan jadwal. */
  const $nikDokter = $(".nik_dokter");
  const $jadwalDokter = $(".jadwal_dokter");
  const $semuaJadwal = $("#semua_jadwal");
  let requestDokter = null;
  let requestJadwal = null;
  let kuotaJadwal = {};

  /* Checkbox "semua jadwal": dokter & jadwal semua hari praktik, bukan hanya hari ini*/
  function semua_jadwal() {
    return $semuaJadwal.is(":checked");
  }

  function getCabangDokter(kodeCabang, nik) {
    return $.getJSON(
      base_url +
        "master/dokter/ajaxCabangDokter?kode_cabang=" +
        encodeURIComponent(kodeCabang) +
        "&nik=" +
        encodeURIComponent(nik || "") +
        (semua_jadwal() ? "&semua=1" : ""),
    );
  }

  /* Isi kolom "Kuota PerJadwal" dari jadwal terpilih. Kuota hanya dihitung
     untuk jadwal hari ini; jadwal hari lain dikosongkan.*/
  function set_kuota() {
    const k = kuotaJadwal[$jadwalDokter.val()];
    let teks = "";
    if (k) {
      teks = k.kuota
        ? "Terisi " + k.terisi + " dari " + k.kuota + " (sisa " + k.sisa + ")"
        : "Terisi " + k.terisi + " (tanpa kuota)";
    }
    $("#kuota_harian").val(teks);
  }

  /* Pilih ulang nilai old() setelah submit gagal. Sekali pakai: bila petugas
     lalu mengganti lokasi/dokter, pilihan lama tidak boleh muncul lagi.*/
  function pilih_lama($elm) {
    const nilai = $elm.attr("data-terpilih");
    $elm.removeAttr("data-terpilih");
    if (!nilai) return;

    const ada = $elm.find("option").filter(function () {
      return this.value === nilai;
    }).length;
    if (ada) $elm.val(nilai).trigger("change.select2");
  }

  /* Ganti isi dropdown; tanpa opsi, dropdown dikunci dan teks jadi keterangan.
     select2 menampilkan placeholder-nya, bukan teks option kosong. */
  function isi_dropdown($elm, teks, opsi) {
    const select2 = $elm.data("select2");
    if (select2 && select2.selection.placeholder) {
      select2.selection.placeholder.text = teks;
    }
    $elm
      .empty()
      .append(opsi || "")
      .prepend($("<option>").val("").text(teks))
      .val("")
      .prop("disabled", !opsi)
      .trigger("change.select2");
  }

  /* Tambahkan keterisian kuota hari ini ke teks tiap jadwal.
     kuota 0 = jadwal tanpa batas; jadwal penuh tetap bisa dipilih (hanya info). */
  function label_kuota(jadwal, kuota) {
    const hasil = {};
    $.each(jadwal || {}, function (id, teks) {
      const k = kuota && kuota[id];
      if (!k) {
        hasil[id] = teks;
      } else if (!k.kuota) {
        hasil[id] = teks + " — terisi " + k.terisi + " (tanpa kuota)";
      } else if (k.sisa > 0) {
        hasil[id] = teks + " — terisi " + k.terisi + "/" + k.kuota + ", sisa " + k.sisa;
      } else {
        hasil[id] = teks + " — PENUH " + k.terisi + "/" + k.kuota;
      }
    });
    return hasil;
  }

  function set_cabang() {
    if (!$nikDokter.length) return;

    /* Dokter yang login: pilihannya tetap dirinya sendiri di semua lokasi*/
    if ($nikDokter.data("kunci") == 1) {
      $nikDokter.prop("disabled", false);
      set_jadwal();
      return;
    }

    const kodeCabang = $("#cabang").val();
    requestDokter = null;
    isi_dropdown(
      $nikDokter,
      kodeCabang ? "Memuat dokter..." : "-- Pilih Lokasi Dahulu --",
    );
    set_jadwal();
    if (!kodeCabang) return;

    /* Jawaban untuk pilihan sebelumnya tidak boleh menimpa pilihan baru*/
    const request = getCabangDokter(kodeCabang);
    requestDokter = request;
    request
      .done(function (data) {
        if (requestDokter !== request) return;
        const opsi = generate_options(data.nama_dokter);
        isi_dropdown(
          $nikDokter,
          opsi
            ? "-- Pilih Dokter --"
            : semua_jadwal()
              ? "Tidak ada dokter dengan jadwal di lokasi ini"
              : "Tidak ada dokter dengan jadwal hari ini di lokasi ini",
          opsi,
        );
        pilih_lama($nikDokter);
        if ($nikDokter.val()) set_jadwal();
      })
      .fail(function () {
        if (requestDokter !== request) return;
        isi_dropdown($nikDokter, "Dokter gagal dimuat, pilih ulang lokasi");
      });
  }

  function set_jadwal() {
    const kodeCabang = $("#cabang").val();
    const nik = $nikDokter.val();

    requestJadwal = null;
    kuotaJadwal = {};
    set_kuota();
    $("#kode_hari_mesin").val("");
    if (!kodeCabang || !nik) {
      isi_dropdown($jadwalDokter, "-- Pilih Dokter Dahulu --");
      return;
    }
    isi_dropdown($jadwalDokter, "Memuat jadwal...");

    const request = getCabangDokter(kodeCabang, nik);
    requestJadwal = request;
    request
      .done(function (data) {
        if (requestJadwal !== request) return;
        kuotaJadwal = data.kuota_jadwal || {};
        const opsi = generate_options(
          label_kuota(data.jadwal_dokter, data.kuota_jadwal),
        );
        isi_dropdown(
          $jadwalDokter,
          opsi
            ? "-- Pilih Jadwal --"
            : semua_jadwal()
              ? "Tidak ada jadwal di lokasi ini"
              : "Tidak ada jadwal hari ini di lokasi ini",
          opsi,
        );
        pilih_lama($jadwalDokter);
        set_kuota();

        /* enable kode hari*/
        $("#kode_hari_mesin").val(data.kode_hari_mesin || "");
      })
      .fail(function () {
        if (requestJadwal !== request) return;
        isi_dropdown($jadwalDokter, "Jadwal gagal dimuat, pilih ulang dokter");
      });
  }

  function set_hiddenKolom($elm, url) {
    const value = $elm.val();

    if (value === "promil" || value === "konsultasi") {
      $(".hamil").hide();
      $(".hpht").val("");
      $(".tp").val("");
      $(".usia_kehamilan").val("");
      $(".tp").prop("required", false);
      /* wajib: kolom tersembunyi yang masih invalid bikin submit diblokir diam-diam*/
      resetValidasi($(".tp").add(".hpht"));
    } else {
      $(".hamil").show();
      $(".tp").attr("required", "required");
    }
  }

  /* Hapus pesan custom validity; nilai yang diisi datepicker/otomatis tidak*/
  /* memicu event input/change, jadi pesan "invalid" bisa nyangkut permanen*/
  function resetValidasi($elm) {
    $elm.each(function () {
      if (this.setCustomValidity) this.setCustomValidity("");
    });
  }

  /* Parse tanggal format "dd-mm-yyyy" -> moment (month di moment 0-indexed)*/
  function parseTanggal(value) {
    var parts = value.split("-");
    return moment([
      Number(parts[2]), /* tahun*/
      Number(parts[1]) - 1, /* bulan (0-indexed)*/
      Number(parts[0]), /* tanggal*/
    ]);
  }

  /* Hitung & tampilkan usia kehamilan dari HPHT sampai hari ini*/
  function tampilkanUsiaKehamilan(hpht) {
    var today = moment().startOf("day");
    var totalHari = today.diff(hpht, "days");

    if (totalHari < 0) {
      $(".usia_kehamilan").val("");
      document.getElementById("nilaiKalkulasi").innerHTML = "";
      return;
    }

    var pekan = Math.floor(totalHari / 7);
    var hari = totalHari % 7;

    $(".usia_kehamilan").val(pekan);
    document.getElementById("nilaiKalkulasi").innerHTML =
      pekan + " minggu, " + hari + " hari.";
    document.getElementById("nilaiKalkulasiSend").value =
      pekan + " minggu," + hari + " hari.";
  }

  function set_usiaKehamilan($elm) {
    const value = $elm.val();
    if (!value) return;

    var hpht = parseTanggal(value);
    if (!hpht.isValid()) return;

    /* Rumus Naegele: TP = HPHT + 1 tahun - 3 bulan + 7 hari*/
    var tp = hpht
      .clone()
      .add(1, "years")
      .subtract(3, "months")
      .add(7, "days");

    /* Format dd-mm-yyyy di Kolom TP*/
    $(".tp").val(tp.format("DD-MM-YYYY"));
    resetValidasi($(".tp").add($elm));

    tampilkanUsiaKehamilan(hpht);
  }

  function set_usiaHpHt($elm) {
    const value = $elm.val();
    if (!value) return;

    var tp = parseTanggal(value);
    if (!tp.isValid()) return;

    /* Kebalikan rumus Naegele: HPHT = TP - 1 tahun + 3 bulan - 7 hari*/
    var hpht = tp
      .clone()
      .subtract(1, "years")
      .add(3, "months")
      .subtract(7, "days");

    /* Format dd-mm-yyyy di Kolom HPHT*/
    $(".hpht").val(hpht.format("DD-MM-YYYY"));
    resetValidasi($(".hpht").add($elm));

    tampilkanUsiaKehamilan(hpht);
  }

  $(".prosedur_masuk").change(function () {
    set_caraMasuk($(this));
  });
  $(".cabang").change(function () {
    set_cabang();
  });
  $nikDokter.change(function () {
    set_jadwal();
  });
  $jadwalDokter.change(function () {
    set_kuota();
  });
  /* Muat ulang dokter & jadwal; pilihan yang masih ada tetap dipilih*/
  $semuaJadwal.change(function () {
    if ($nikDokter.val()) $nikDokter.attr("data-terpilih", $nikDokter.val());
    if ($jadwalDokter.val()) $jadwalDokter.attr("data-terpilih", $jadwalDokter.val());
    set_cabang();
  });
  $(".jenis_periksa").change(function () {
    set_hiddenKolom($(this));
  });
  $(".hpht").change(function () {
    set_usiaKehamilan($(this));
  });
  $(".tp").change(function () {
    set_usiaHpHt($(this));
  });

  $("body").delegate(".add-tindakan", "click", function (e) {
    e.preventDefault;
    $this = $(this);
    $bootbox = bootbox.dialog({
      title: "Tambah Tindakan Oleh Dokter",
      message: '<div class="loader-ring loader"></div>',
      buttons: {
        cancel: {
          label: "Cancel",
        },
        success: {
          label: "Submit",
          className: "btn-success submit",
          callback: function () {
            $bootbox.find(".alert").remove();
            $button_submit.prepend(
              '<i class="fas fa-circle-notch fa-spin me-2 fa-lg"></i>',
            );
            $button.prop("disabled", true);
            $form_filled = $bootbox.find("form");
            url_edit = $form_filled.attr("action");

            $.ajax({
              type: "POST",
              url: url_edit,
              data: $form_filled.serialize(),
              dataType: "text",
              success: function (data) {
                console.log(data);
                data = $.parseJSON(data);
                console.log(data);

                if (data.status == "ok") {
                  $bootbox.modal("hide");
                  const Toast = Swal.mixin({
                    toast: true,
                    position: "top-end",
                    showConfirmButton: false,
                    timer: 2500,
                    timerProgressBar: true,
                    iconColor: "white",
                    customClass: {
                      popup: "bg-success text-light toast p-2",
                    },
                    didOpen: (toast) => {
                      toast.addEventListener("mouseenter", Swal.stopTimer);
                      toast.addEventListener("mouseleave", Swal.resumeTimer);
                    },
                  });
                  Toast.fire({
                    html: '<div class="toast-content"><i class="far fa-check-circle me-2"></i> Data berhasil disimpan</div>',
                  });
                  table.draw(true);
                } else {
                  $button_submit.find("i").remove();
                  $button.prop("disabled", false);
                  $bootbox
                    .find(".modal-body")
                    .prepend(
                      '<div class="alert alert-dismissible alert-danger" role="alert">' +
                        data.message +
                        '<button type="button" class="close" data-dismiss="alert" aria-label="Close"><span aria-hidden="true">&times;</span></button></div>',
                    );
                }
              },
              error: function (xhr) {
                console.log(xhr.responseText);
              },
            });
            return false;
          },
        },
      },
    });

    var $button = $bootbox.find("button").prop("disabled", true);
    var $button_submit = $bootbox.find("button.submit");
    var id = $(this).attr("data-id");
    $.get(current_url + "/ajaxFormTindakan?id=" + id, function (html) {
      $button.prop("disabled", false);
      $bootbox.find(".modal-body").empty().append(html);
    });
  });

  $("body").delegate(".add-obat", "click", function (e) {
    e.preventDefault;
    $this = $(this);
    $bootbox = bootbox.dialog({
      title: "Tambah Obat",
      message: '<div class="loader-ring loader"></div>',
      buttons: {
        cancel: {
          label: "Cancel",
        },
        success: {
          label: "Submit",
          className: "btn-success submit",
          callback: function () {
            $bootbox.find(".alert").remove();
            $button_submit.prepend(
              '<i class="fas fa-circle-notch fa-spin me-2 fa-lg"></i>',
            );
            $button.prop("disabled", true);
            $form_filled = $bootbox.find("form");
            url_edit = $form_filled.attr("action");

            $.ajax({
              type: "POST",
              url: url_edit,
              data: $form_filled.serialize(),
              dataType: "text",
              success: function (data) {
                console.log(data);
                data = $.parseJSON(data);
                console.log(data);

                if (data.status == "ok") {
                  $bootbox.modal("hide");
                  const Toast = Swal.mixin({
                    toast: true,
                    position: "top-end",
                    showConfirmButton: false,
                    timer: 2500,
                    timerProgressBar: true,
                    iconColor: "white",
                    customClass: {
                      popup: "bg-success text-light toast p-2",
                    },
                    didOpen: (toast) => {
                      toast.addEventListener("mouseenter", Swal.stopTimer);
                      toast.addEventListener("mouseleave", Swal.resumeTimer);
                    },
                  });
                  Toast.fire({
                    html: '<div class="toast-content"><i class="far fa-check-circle me-2"></i> Data berhasil disimpan</div>',
                  });
                  table.draw(true);
                } else {
                  $button_submit.find("i").remove();
                  $button.prop("disabled", false);
                  $bootbox
                    .find(".modal-body")
                    .prepend(
                      '<div class="alert alert-dismissible alert-danger" role="alert">' +
                        data.message +
                        '<button type="button" class="close" data-dismiss="alert" aria-label="Close"><span aria-hidden="true">&times;</span></button></div>',
                    );
                }
              },
              error: function (xhr) {
                console.log(xhr.responseText);
              },
            });
            return false;
          },
        },
      },
    });

    var $button = $bootbox.find("button").prop("disabled", true);
    var $button_submit = $bootbox.find("button.submit");
    var id = $(this).attr("data-id");
    $.get(current_url + "/ajaxFormTambahObat?id=" + id, function (html) {
      $button.prop("disabled", false);
      $bootbox.find(".modal-body").empty().append(html);
    });
  });

  /* const dayJsDefault = [0,1,2,3,4,5,6];*/
  /* const kodeHariMesin= $("#kode_hari_mesin").val();*/
  /* moment.locale('id');*/

  /* Rencana datang*/
  $("#rencana_datang, #tp, #hpht").datepicker({
    format: "dd-mm-yyyy hh:ii", /* Added time format*/
    weekStart: 1,
    locale: "id",
    language: "id",
    autoclose: true,
    todayHighlight: true,
    /* Add these lines to enable time selection if the datepicker supports it*/
    /* startView: 2, // Start with month view*/
    /* minView: 0,   // Allow selection down to minutes*/
  });

  $("#collapseOne").collapse({
    toggle: true,
  });

  /* Submit biasa (bukan AJAX): server membalas redirect. Gagal -> kembali ke
     form dengan old(), berhasil -> #pendaftaran-tersimpan di bawah.*/
  const $formDaftar = $("form#daftarOnsite");
  const draf = $formDaftar.length ? FormDraft.buat($formDaftar) : null;
  let terkirim = false;

  $formDaftar.on("submit", function (e) {
    if (terkirim) {
      e.preventDefault(); /* klik ganda tidak boleh membuat dua pendaftaran*/
      return;
    }
    terkirim = true;
    draf.simpan();
    $formDaftar.find("button[type=submit]").prop("disabled", true);
  });

  /* Tombol Back setelah submit: buang salinan halaman lama dari bfcache*/
  $(window).on("pageshow", function (e) {
    if (terkirim && e.originalEvent.persisted) {
      location.reload();
    }
  });

  $("#kosongkan-draf").on("click", function () {
    draf.buang();
    location.replace(location.href);
  });

  function tampilkanTersimpan(noReg) {
    /* URL tujuan setelah hitung mundur (tindakan dokter / evaluasi awal)*/
    const urlTindakan = noReg
      ? base_url +
        "tindakandokter/add?no_reg=" +
        encodeURIComponent(noReg) +
        "&form=evaluasi-awal"
      : null;
    const detikMundur = 5; /* durasi hitung mundur (detik)*/
    let timerInterval;

    Swal.fire({
      title: "Pasien Berhasil Disimpan!",
      html: urlTindakan
        ? 'Otomatis diarahkan ke <b>Tindakan Dokter</b> dalam <b class="sisa-detik">' +
          detikMundur +
          "</b> detik.<br>Atau pilih langkah lain di bawah."
        : "Pilih Langkah Selanjutnya..",
      icon: "success",
      timer: urlTindakan ? detikMundur * 1000 : undefined,
      timerProgressBar: !!urlTindakan,
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Ya, Input Lagi!",
      cancelButtonText: "Kembali Ke List!",
      allowOutsideClick: false,
      didOpen: () => {
        if (!urlTindakan) return;
        const el = Swal.getHtmlContainer().querySelector(".sisa-detik");
        timerInterval = setInterval(() => {
          if (el) {
            el.textContent = Math.ceil(Swal.getTimerLeft() / 1000);
          }
        }, 200);
      },
      willClose: () => {
        clearInterval(timerInterval);
      },
    }).then((result) => {
      /* "Input lagi" cukup menutup dialog: form di belakangnya sudah kosong*/
      if (result.dismiss === Swal.DismissReason.cancel) {
        window.location.href = base_url + "pendaftaran"; /* Kembali ke list*/
      } else if (result.dismiss === Swal.DismissReason.timer && urlTindakan) {
        window.location.href = urlTindakan; /* Timeout: ke tindakan dokter*/
      }
    });
  }

  $(".clikDetailNomor").on("click", function (e) {
    e.preventDefault();

    const loadingIndicator = document.getElementById("loading-spinner");
    loadingIndicator.style.display = "block"; /* Show the loading indicator*/

    var dataIdValue = $(this).data("id");
    console.log("Data ID:", dataIdValue);

    fetch(base_url + "pendaftaran/cekNomorByName?searchValue=" + dataIdValue, {
      method: "GET",
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            "Harap Refresh Halaman Ini Kembali!, Service WA Down!",
          );
        }
        return response.json(); /* or response.text() if not JSON*/
      })
      .then((response) => {
        console.log(response);
        if (response.status === "success") {
          $("#no_wa").val(response.message.wa_phone);
        } else {
          Swal.fire("Error!", response.message, "error");
          $("#no_wa").val("");
        }
      })
      .catch((error) => {
        /* Handle AJAX errors*/
        Swal.fire("Error!", error.message, "error");
      })
      .finally(() => {
        loadingIndicator.style.display = "none"; /* Hide the loading indicator*/
      });
  });

  /* Cari Dokter*/
  $(".cariDokter")
    .typeahead(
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
          empty: [
            '<div class="d-flex justify-content-center">Data Dokter Tidak Ada!</div>',
          ].join("\n"),
          suggestion: function (item) {
            return "<div>" + item.value + "</div>";
          },
        },
        source: function (query, processSync, processAsync) {
          /* processSync(['This suggestion appears immediately', 'This one too']);*/
          return $.ajax({
            url: base_url + "master/dokter/typeahead",
            dataType: "json",
            type: "POST",
            data: {
              max_rows: 15,
              q: query,
            },
            beforeSend: function (xhr) {
              xhr.setRequestHeader("X-CSRF-Token", tokenHash);
            },
            success: function (data) {
              var return_list = [],
                i = data.length;
              while (i--) {
                return_list[i] = {
                  id: data[i].nik,
                  value: data[i].nik + " - " + data[i].nama_pegawai,
                  nama_pegawai: data[i].nama_pegawai,
                  nik: data[i].nik,
                };
              }
              /* in this example, json is simply an array of strings*/
              return processAsync(return_list);
            },
          });
        },
      },
    )
    .on("typeahead:selected", onSelectedNamaDokter)
    .on("typeahead:asyncrequest", function (e) {
      $(e.target).addClass("sLoading");
    })
    .on("typeahead:asynccancel typeahead:asyncreceive", function (e) {
      $(e.target).removeClass("sLoading");
    });

  /* Kosongkan nik tersembunyi saat input dokter dikosongkan*/
  $(".cariDokter").on("input typeahead:change", function () {
    if ($(this).val().trim() === "") {
      $("#nik").val("");
    }
  });

  if (draf) {
    /* Server memastikan data tersimpan: baru sekarang drafnya dihapus.
       Harus sebelum pulihkan(), karena kuncinya bisa sama dengan form ini.*/
    const $tersimpan = $("#pendaftaran-tersimpan");
    if ($tersimpan.length) {
      FormDraft.hapus($tersimpan.attr("data-kunci-draf"));
      tampilkanTersimpan($tersimpan.attr("data-no-reg"));
    }

    /* old() dari server lebih baru daripada draf, jadi tidak ditimpa*/
    if ($formDaftar.data("input-lama") != 1) {
      const $prosedur = $(".prosedur_masuk");
      const prosedurAwal = $prosedur.val();
      const isian = draf.pulihkan(["rencana_datang"]);

      if (isian) {
        $("#info-draf").removeClass("d-none");
        /* Pilihan cara masuk bergantung pada prosedur masuk*/
        if ($prosedur.val() && $prosedur.val() !== prosedurAwal) {
          set_caraMasuk($prosedur, isian.cara_masuk);
        }
        $(".no_rm").trigger("riwayat:muat");
      }
    }

    set_hiddenKolom($(".jenis_periksa"));
    $("#nilaiKalkulasi").text($("#nilaiKalkulasiSend").val());
    draf.pantau();
  }

  /* Lokasi sudah terpilih saat form dibuka*/
  set_cabang();

  /* source: https://stackoverflow.com/a/19540313*/
  function onSelectedNamaDokter($e, datum) {
    $("#nama_pegawai").val(datum.nama_pegawai);
    $("#nik").val(datum.nik);
  }
});
