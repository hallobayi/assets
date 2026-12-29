/**
 * 	Developed by : Muchamad Desta Fadilah a.ka. topidesta
 *	Website		 : https://topidesta.my.id
 *	Year		 : 2024
 *  Description  : Function Javascript (Vanilla, jQuery or Other Style Plugins Added) to Support Tindakan Module.
 */

/* LIST PASIEN DI MASTER PASIEN */
jQuery(document).ready(function () {
  console.log("Init Tindakan Dokter");

  /* source: https://stackoverflow.com/a/67184094 */
  var tokenHash = $("input[name=csrf_test_name]").val(); /* console.log(tokenHash) */

  tinymce
    .init({
      selector: ".tinymce",
      plugins: "imagepick advlist lists link wordcount codesample",
      toolbar:
        "styleselect | bold italic underline strikethrough | forecolor | numlist bullist | image codesample",
      branding: false,
      image_title: true,
      image_description: true,
      statusbar: false,
      image_caption: true,

      file_picker_types: "image",
      file_picker_callback: function (callback, value, meta) {
        tinymce.activeEditor.windowManager.openUrl({
          title: "File Picker",
          url: filepicker_server_url + "tinymce",
          height: filepicker_height,
          width: filepicker_width,
          resizable: true,
          maximizable: true,
          inline: 1,
          onMessage: function (instance, data) {
            if (data.mceAction == "setFileUrl") {
              callback(data.meta.url, {
                alt: data.meta.alt_text,
                title: data.meta.title,
              });
            }
          },
        });
        /* .then(function () { */
        /* console.log('oke');
				theme_color = $('html').attr('data-bs-theme');
				$iframe = $('.card-body').find('iframe');
				$iframe_content = $iframe.contents();
				$iframe_content.find('html').attr('data-bs-theme', theme_color); */

        /* }) */
      },

      codesample_content_css: base_url + "vendors/prism/themes/prism-dark.css",
    })
    .then(function (editors) {
      if ($("html").attr("data-bs-theme") == "dark") {
        $iframe = $(".card-body").find("iframe");
        $iframe_content = $iframe.contents();
        $iframe_content.find("#theme-style").remove();
        $iframe_content
          .find("head")
          .append('<style id="theme-style">body{color: #adb5bd}</style>');
        $iframe_content
          .find("head")
          .append(
            '<style id="theme-style">::-webkit-scrollbar { width: 15px; height: 3px;}::-webkit-scrollbar-button {  background-color: #141925;height: 0; }::-webkit-scrollbar-track {  background-color: #646464;}::-webkit-scrollbar-track-piece { background-color: #202632;}::-webkit-scrollbar-thumb { height: 35px; background-color: #181c26;border-radius: 0;}::-webkit-scrollbar-corner { background-color: #646464;}}::-webkit-resizer { background-color: #666;}</style>',
          );
      }
    });

  /* SOAP DATATABLES */
  let dataTablesRiwayatSoap = "";
  const column =
    typeof $("#riwayatsoap-column").html() === "string"
      ? $.parseJSON($("#riwayatsoap-column").html())
      : {};
  let url = $("#riwayatsoap-url").text();

  const settings = {
    processing: true,
    serverSide: true,
    scrollX: true,
    order: [1, "desc"],
    ajax: {
      url: url,
      type: "POST",
      data: { csrf_test_name: tokenHash }, /* source: https://stackoverflow.com/a/50541928 */
    },
    oLanguage: {
      sLengthMenu: "_MENU_ records per page",
      sSearch: "Cari <span style='color:#F00;'>(Tekan Enter)</span>: _INPUT_",
    },
    columns: typeof column === "object" ? column : "",
    initComplete: function (settings, json) {
      /* source: https://stackoverflow.com/a/30937415 */
      $(".dataTables_filter input").unbind();
      $(".dataTables_filter input").bind("keyup", function (e) {
        if (e.keyCode == 13) {
          dataTablesRiwayaSoap.search(this.value).draw();
        }
      });
    },
    fnRowCallback: function (nRow, aoData) {
      console.log(aoData);

      switch (aoData["kolom_soap"]) {
        case "s":
          /* $('td', nRow).eq(9).text('Registrasi', nRow).css('color', 'Sienna').css("font-weight","Bold").addClass('ObstetriRelase').on("click", function(){ klikDetail(aoData['no_reg']); }).css('cursor', 'pointer'); */
          $("td", nRow)
            .eq(3)
            .text("Subject (S)", nRow)
            .css("color", "#0072c6")
            .css("font-weight", "Bold");
          break;
        case "o":
          $("td", nRow)
            .eq(3)
            .text("Objective (O)", nRow)
            .css("color", "#0072c6")
            .css("font-weight", "Bold");
          break;
        case "a":
          $("td", nRow)
            .eq(3)
            .text("Assesstment (A)", nRow)
            .css("color", "#0072c6")
            .css("font-weight", "Bold");
          break;
        case "p":
          $("td", nRow)
            .eq(3)
            .text("Plan (P)", nRow)
            .css("color", "#0072c6")
            .css("font-weight", "Bold");
          break;
      }
    },
  };

  dataTablesRiwayatSoap = $("#tabel-riwayatsoap").DataTable(settings);
  dataTablesRiwayatSoap.columns.adjust().draw();

  /* EVALUASI DATATABLES */
  let dataTablesRiwayatEvaluasi = "";
  const columnEvaluasi =
    typeof $("#riwayatevaluasi-column").html() === "string"
      ? $.parseJSON($("#riwayatevaluasi-column").html())
      : {};
  let urlEvaluasi = $("#riwayatevaluasi-url").text();

  const settingsEvaluasi = {
    processing: true,
    serverSide: true,
    scrollX: true,
    order: [1, "desc"],
    ajax: {
      url: urlEvaluasi,
      type: "POST",
      data: { csrf_test_name: tokenHash }, /* source: https://stackoverflow.com/a/50541928 */
    },
    oLanguage: {
      sLengthMenu: "_MENU_ records per page",
      sSearch: "Cari <span style='color:#F00;'>(Tekan Enter)</span>: _INPUT_",
    },
    columns: typeof columnEvaluasi === "object" ? columnEvaluasi : "",
    initComplete: function (settingsEvaluasi, json) {
      /* source: https://stackoverflow.com/a/30937415 */
      $(".dataTables_filter input").unbind();
      $(".dataTables_filter input").bind("keyup", function (e) {
        if (e.keyCode == 13) {
          dataTablesRiwayatEvaluasi.search(this.value).draw();
        }
      });
    },
    fnRowCallback: function (nRow, aoData) {
      console.log(aoData);

      switch (aoData["kolom_soap"]) {
        case "s":
          /* $('td', nRow).eq(9).text('Registrasi', nRow).css('color', 'Sienna').css("font-weight","Bold").addClass('ObstetriRelase').on("click", function(){ klikDetail(aoData['no_reg']); }).css('cursor', 'pointer'); */
          $("td", nRow)
            .eq(3)
            .text("Subject (S)", nRow)
            .css("color", "#0072c6")
            .css("font-weight", "Bold");
          break;
        case "o":
          $("td", nRow)
            .eq(3)
            .text("Objective (O)", nRow)
            .css("color", "#0072c6")
            .css("font-weight", "Bold");
          break;
        case "a":
          $("td", nRow)
            .eq(3)
            .text("Assesstment (A)", nRow)
            .css("color", "#0072c6")
            .css("font-weight", "Bold");
          break;
        case "p":
          $("td", nRow)
            .eq(3)
            .text("Plan (P)", nRow)
            .css("color", "#0072c6")
            .css("font-weight", "Bold");
          break;
      }
    },
  };

  dataTablesRiwayatEvaluasi = $("#tabel-riwayatevaluasi").DataTable(
    settingsEvaluasi,
  );
  dataTablesRiwayatEvaluasi.columns.adjust().draw();

  /* OBAT DATATABLES */
  let dataTablesRiwayatObat = "";
  const columnObat =
    typeof $("#riwayatobat-column").html() === "string"
      ? $.parseJSON($("#riwayatobat-column").html())
      : {};
  let urlObat = $("#riwayatobat-url").text();

  const settingsObat = {
    processing: true,
    serverSide: true,
    scrollX: true,
    order: [1, "desc"],
    ajax: {
      url: urlObat,
      type: "POST",
      data: { csrf_test_name: tokenHash }, /* source: https://stackoverflow.com/a/50541928 */
    },
    oLanguage: {
      sLengthMenu: "_MENU_ records per page",
      sSearch: "Cari <span style='color:#F00;'>(Tekan Enter)</span>: _INPUT_",
    },
    columns: typeof columnObat === "object" ? columnObat : "",
    initComplete: function (settingsObat, json) {
      /* source: https://stackoverflow.com/a/30937415 */
      $(".dataTables_filter input").unbind();
      $(".dataTables_filter input").bind("keyup", function (e) {
        if (e.keyCode == 13) {
          dataTablesRiwayatObat.search(this.value).draw();
        }
      });
    },
    fnRowCallback: function (nRow, aoData) {
      console.log(aoData);

      switch (aoData["kolom_soap"]) {
        case "s":
          /* $('td', nRow).eq(9).text('Registrasi', nRow).css('color', 'Sienna').css("font-weight","Bold").addClass('ObstetriRelase').on("click", function(){ klikDetail(aoData['no_reg']); }).css('cursor', 'pointer'); */
          $("td", nRow)
            .eq(3)
            .text("Subject (S)", nRow)
            .css("color", "#0072c6")
            .css("font-weight", "Bold");
          break;
        case "o":
          $("td", nRow)
            .eq(3)
            .text("Objective (O)", nRow)
            .css("color", "#0072c6")
            .css("font-weight", "Bold");
          break;
        case "a":
          $("td", nRow)
            .eq(3)
            .text("Assesstment (A)", nRow)
            .css("color", "#0072c6")
            .css("font-weight", "Bold");
          break;
        case "p":
          $("td", nRow)
            .eq(3)
            .text("Plan (P)", nRow)
            .css("color", "#0072c6")
            .css("font-weight", "Bold");
          break;
      }
    },
  };

  dataTablesRiwayatObat = $("#tabel-riwayatobat").DataTable(settingsObat);
  dataTablesRiwayatObat.columns.adjust().draw();

  /* ============================================================
   * LAYANAN / TINDAKAN DATATABLES
   * Daftar tindakan pada satu pendaftaran (form "Tambah Tindakan/Layanan").
   * Tabelnya hanya ada di form layanan, jadi seluruh blok dijaga dengan
   * pengecekan keberadaan elemen supaya form lain tidak ikut kena request.
   * ============================================================ */
  let dataTablesRiwayatLayanan = null;
  let settingsLayanan = null;

  if ($("#tabel-riwayatlayanan").length) {
    const columnLayanan =
      typeof $("#riwayatlayanan-column").html() === "string"
        ? $.parseJSON($("#riwayatlayanan-column").html())
        : [];
    const settingLayananView =
      typeof $("#riwayatlayanan-setting").html() === "string"
        ? $.parseJSON($("#riwayatlayanan-setting").html())
        : {};

    settingsLayanan = {
      processing: true,
      serverSide: true,
      scrollX: true,
      order: [settingLayananView.order || [1, "desc"]],
      columnDefs: settingLayananView.columnDefs || [],
      ajax: {
        url: $("#riwayatlayanan-url").text(),
        type: "POST",
        data: { csrf_test_name: tokenHash },
      },
      oLanguage: {
        sLengthMenu: "_MENU_ records per page",
        sSearch: "Cari <span style='color:#F00;'>(Tekan Enter)</span>: _INPUT_",
        sEmptyTable: "Belum ada tindakan/layanan pada registrasi ini",
        sZeroRecords: "Tindakan/layanan tidak ditemukan",
      },
      columns: columnLayanan,
      initComplete: function () {
        /* Cari baru jalan setelah Enter supaya tidak membanjiri server. */
        /* source: https://stackoverflow.com/a/30937415 */
        $(this)
          .closest(".dataTables_wrapper")
          .find(".dataTables_filter input")
          .unbind()
          .bind("keyup", function (e) {
            if (e.keyCode == 13) {
              dataTablesRiwayatLayanan.search(this.value).draw();
            }
          });
      },
    };

    dataTablesRiwayatLayanan = $("#tabel-riwayatlayanan").DataTable(
      settingsLayanan,
    );
    dataTablesRiwayatLayanan.columns.adjust().draw();
  }

  /* Muat ulang isi tabel layanan setelah simpan/hapus.
     Paging sengaja dipertahankan (reload/load dengan resetPaging = false). */
  function reloadTabelLayanan(urlAjax) {
    if (!dataTablesRiwayatLayanan) return;

    if (urlAjax) {
      settingsLayanan.ajax.url = urlAjax;
      dataTablesRiwayatLayanan.ajax.url(urlAjax).load(null, false);
      return;
    }

    dataTablesRiwayatLayanan.ajax.reload(null, false);
  }

  /* Ada Bugs di CSRF Token */
  $("#riwayat-soap-tab").click(function () {
    let urlSoap = $("#riwayatsoap-url").html();
    $.ajax({
      url: urlSoap,
      dataType: "json",
      type: "POST",
      /* data: { */
      /*     'csrf_test_name': tokenHash */
      /* }, */
      success: function (data) {
        console.log(data);
      },
    });
  });

  /* Detail SOAP */
  var dataTablesSoap = $("#tabel-riwayatsoap");
  dataTablesSoap.on("click", "button.detail-soap", function (ev) {
    ev.preventDefault();
    ev.stopPropagation();

    let idSoap = $(this).data("id");
    $.ajax({
      url: base_url + "tindakandokter/ajaxDetailSoap/" + idSoap,
      dataType: "json",
      type: "GET",
      success: function (v) {
        /* Controller mengembalikan { status, no_reg, kolom_label, inputan_ke, */
        /* status_data, nama_petugas, date_created, groups:[{title, fields:[{label,value}]}] } */
        if (!v || v.status !== "success") {
          bootbox.alert(
            (v && v.message) || "Data SOAP tidak dapat ditampilkan."
          );
          return;
        }

        var esc = function (s) {
          return $("<div>").text(s == null ? "" : s).html();
        };

        /* Nilai textarea bisa multi-baris: escape dulu, baru ubah newline jadi <br> */
        var escMultiline = function (s) {
          return esc(s).replace(/\r\n|\r|\n/g, "<br>");
        };

        /* Satu item pada ringkasan header (label kecil di atas, nilai di bawah) */
        var itemHeader = function (label, isi, kolomLebar) {
          return (
            '<div class="' + kolomLebar + '">' +
            '<div class="text-uppercase text-muted fw-semibold" style="font-size:.7rem;letter-spacing:.04em">' +
            esc(label) +
            "</div>" +
            '<div class="fw-semibold text-break">' + isi + "</div>" +
            "</div>"
          );
        };

        var warnaPanel = { s: "primary", o: "info", a: "warning", p: "success" };
        var ikonPanel = {
          s: "bi-chat-left-text",
          o: "bi-clipboard2-pulse",
          a: "bi-journal-medical",
          p: "bi-list-check",
        };
        var kolom = String(v.kolom_soap || "").toLowerCase();
        var warna = warnaPanel[kolom] || "secondary";
        var ikon = ikonPanel[kolom] || "bi-file-medical";

        var html = "";

        /* ---- Ringkasan / header info */
        html += '<div class="card border-0 shadow-sm mb-3">';
        html += '<div class="card-body py-3">';
        html += '<div class="row g-3 align-items-start">';
        html += itemHeader(
          "No. Reg",
          '<span class="font-monospace">' + esc(v.no_reg) + "</span>",
          "col-6 col-md-3"
        );
        html += itemHeader(
          "Panel",
          '<span class="badge text-bg-' + warna + '">' +
            '<i class="bi ' + ikon + ' me-1"></i>' +
            esc(v.kolom_label) +
            "</span>",
          "col-6 col-md-3"
        );
        html += itemHeader(
          "Inputan ke",
          '<span class="badge rounded-pill text-bg-light border">' +
            esc(v.inputan_ke) +
            "</span>",
          "col-6 col-md-2"
        );
        html += itemHeader(
          "Dokter",
          '<i class="bi bi-person-badge me-1 text-muted"></i>' +
            esc(v.nama_petugas),
          "col-6 col-md-4"
        );
        html += itemHeader(
          "Tanggal",
          '<i class="bi bi-calendar-event me-1 text-muted"></i>' +
            esc(v.date_created),
          "col-12 col-md-6"
        );
        if (v.total_field) {
          html += itemHeader(
            "Jumlah isian",
            '<span class="badge rounded-pill text-bg-secondary">' +
              esc(v.total_field) +
              " kolom terisi</span>",
            "col-12 col-md-6"
          );
        }
        html += "</div></div></div>";

        /* ---- Isian per grup */
        var groups = v.groups || [];
        if (!groups.length) {
          html +=
            '<div class="alert alert-light border text-center text-muted mb-0">' +
            '<i class="bi bi-inbox fs-4 d-block mb-1"></i>' +
            "Tidak ada isian pada panel ini." +
            "</div>";
        }

        for (var i = 0; i < groups.length; i++) {
          var g = groups[i];
          var fields = g.fields || [];

          html += '<div class="card shadow-sm mb-3">';
          html +=
            '<div class="card-header bg-' + warna + ' bg-opacity-10 border-bottom py-2 ' +
            'd-flex justify-content-between align-items-center">' +
            '<span class="fw-semibold"><i class="bi ' + ikon + ' me-2 text-' + warna + '"></i>' +
            esc(g.title) +
            "</span>" +
            '<span class="badge rounded-pill text-bg-light border">' +
            fields.length +
            "</span>" +
            "</div>";
          html += '<div class="table-responsive">';
          html +=
            '<table class="table table-sm table-striped table-hover align-middle mb-0">';
          html += "<tbody>";
          for (var j = 0; j < fields.length; j++) {
            var nilai = fields[j].value;
            var isiNilai =
              nilai === null || nilai === undefined || String(nilai).trim() === ""
                ? '<span class="text-muted fst-italic">-</span>'
                : escMultiline(nilai);
            html +=
              '<tr><th scope="row" class="fw-normal text-muted ps-3" style="width:38%">' +
              esc(fields[j].label) +
              '</th><td class="text-break pe-3">' +
              isiNilai +
              "</td></tr>";
          }
          html += "</tbody></table></div></div>";
        }

        bootbox.dialog({
          title:
            '<i class="bi bi-file-earmark-medical me-2 text-' + warna + '"></i>' +
            "Detail S.O.A.P",
          message: '<div class="detail-soap-body">' + html + "</div>",
          size: "large",
          scrollable: true,
          centered: true,
          buttons: {
            cancel: {
              label: '<i class="bi bi-x-lg me-1"></i>Tutup',
              className: "btn-secondary",
            },
          },
        });
      },
    });
  });

  /* Cek Riwayat BB & TB dari pendaftaran sebelumnya (tampilkan data dulu, isi manual) */
  var riwayatObstetriTerakhir = "";

  $(document).on("click", ".cek-riwayat-bbtb", function (ev) {
    ev.preventDefault();

    var $btn = $(this);
    var noReg = $btn.data("no_reg");
    var $info = $btn.siblings(".info-riwayat-bbtb");

    $btn.prop("disabled", true);
    $info
      .removeClass("text-danger text-success")
      .addClass("text-muted")
      .html("Mengecek riwayat...");

    $.ajax({
      url:
        base_url +
        "tindakandokter/ajaxCekRiwayatBbTb?no_reg=" +
        encodeURIComponent(noReg),
      dataType: "json",
      type: "GET",
      success: function (res) {
        if (res && res.found) {
          var bb = res.berat_badan || "";
          var tb = res.tinggi_badan || "";

          riwayatObstetriTerakhir = res.riwayat_obstetri || "";

          var infoObstetri = "";
          if (riwayatObstetriTerakhir !== "") {
            infoObstetri =
              "<br />Riwayat Obstetri dari Reg " +
              res.riwayat_obstetri_no_reg +
              " (" +
              res.riwayat_obstetri_tanggal +
              "): <b>" +
              $("<div>").text(riwayatObstetriTerakhir).html() +
              "</b>";
          }

          $info
            .removeClass("text-muted text-danger")
            .addClass("text-success")
            .html(
              "Ditemukan dari Reg " +
                res.no_reg +
                " (" +
                res.tanggal +
                ") &mdash; BB: <b>" +
                (bb || "-") +
                "</b> kg, TB: <b>" +
                (tb || "-") +
                "</b> cm" +
                infoObstetri +
                ' &nbsp;<button type="button" class="btn btn-xs btn-success isi-riwayat-bbtb" ' +
                'data-bb="' +
                bb +
                '" data-tb="' +
                tb +
                '"><i class="fa fa-check pe-1"></i>Isi ke Form</button>'
            );
        } else {
          riwayatObstetriTerakhir = "";
          $info
            .removeClass("text-muted text-success")
            .addClass("text-danger")
            .text("Tidak ada riwayat BB/TB pada pendaftaran sebelumnya.");
        }
      },
      error: function () {
        $info
          .removeClass("text-muted text-success")
          .addClass("text-danger")
          .text("Gagal mengambil data riwayat.");
      },
      complete: function () {
        $btn.prop("disabled", false);
      },
    });
  });

  /* Isi hasil pengecekan riwayat ke form Objective (dijalankan saat tombol diklik) */
  $(document).on("click", ".isi-riwayat-bbtb", function (ev) {
    ev.preventDefault();

    var bb = "" + $(this).data("bb");
    var tb = "" + $(this).data("tb");

    if (bb !== "") {
      $("input[name='objective|berat_badan']").val(bb);
      $("input[name='berat_badan_pasien']").val(bb);
    }
    if (tb !== "") {
      $("input[name='objective|tinggi_badan']").val(tb);
      $("input[name='tinggi_badan_pasien']").val(tb);
    }
    if (riwayatObstetriTerakhir !== "") {
      $("#riwayat_obstetri_kehamilan").val(riwayatObstetriTerakhir);
    }

    $(this)
      .removeClass("btn-success")
      .addClass("btn-secondary")
      .prop("disabled", true)
      .html('<i class="fa fa-check pe-1"></i>Terisi');
  });

  var frmSoap = $(".simpan-tindakan-soap");
  frmSoap.on("click", "button[data-id]", function (ev) {
    /* source: https://stackoverflow.com/a/70750965 */
    ev.preventDefault();
    let kolomSoap = $(this).data("id");

    var postData = $(".simpan-tindakan-soap").serializeArray(); console.log(postData);
    postData.push({ name: "csrf_test_name", value: tokenHash });

    switch (kolomSoap) {
      case "s":
        postData.push({
          name: "status_perokok",
          value: $("input[name=status_perokok]").val(),
        });
        postData.push({
          name: "keluhan_utama",
          value: $("input[name=keluhan_utama]").val(),
        });
        postData.push({
          name: "riwayat_penyakit",
          value: $("input[name=riwayat_penyakit]").val(),
        });
        postData.push({
          name: "riwayat_alergi_obat",
          value: $("input[name=riwayat_alergi_obat]").val(),
        });
        postData.push({
          name: "riwayat_alergi_lainnya",
          value: $("input[name=riwayat_alergi_lainnya]").val(),
        });
        break;

      case "o":
        postData.push({
          name: "suhu_tubuh",
          value: $("input[name=suhu_tubuh]").val(),
        });
        postData.push({ name: "nadi", value: $("input[name=nadi]").val() });
        postData.push({
          name: "sistole",
          value: $("input[name=sistole]").val(),
        });
        postData.push({
          name: "diastole",
          value: $("input[name=diastole]").val(),
        });
        /*
        postData.push({
          name: "kesadaran",
          value: $("input[name=kesadaran]").val(),
        }); */
        postData.push({
          name: "tinggi_badan",
          value: $("input[name=tinggi_badan]").val(),
        });
        postData.push({
          name: "berat_badan",
          value: $("input[name=berat_badan]").val(),
        });
        postData.push({
          name: "frekuensi_napas",
          value: $("input[name=frekuensi_napas]").val(),
        });
        break;

      case "a":
        postData.push({
          name: "diagnosa_sekunder",
          value: $("input[name=diagnosa_sekunder]").val(),
        });
        postData.push({
          name: "kode_tindakan",
          value: $("input[name=kode_tindakan]").val(),
        });
        break;

      case "p":
        postData.push({
          name: "status_pulang",
          value: $("input[name=status_pulang]").val(),
        });
        postData.push({
          name: "keterangan_lain",
          value: $("input[name=keterangan_lain]").val(),
        });
        break;

      default:
        console.log("Undefined Function");
        break;
    }

    $.ajax({
      url: module_url + "/ajaxSubmitTindakanSoap" + "/" + kolomSoap,
      type: "POST",
      cache: false,
      dataType: "json",
      data: $.param(postData),
      success: function (data, textStatus, jqXHR) {
        console.log(textStatus, jqXHR);

        const Toast = Swal.mixin({
          toast: true,
          position: "top-end",
          showConfirmButton: false,
          timer: 5500,
          timerProgressBar: true,
          iconColor: "white",
          customClass: {
            popup: data.backcol + " text-light toast p-2",
          },
          didOpen: (toast) => {
            toast.addEventListener("mouseenter", Swal.stopTimer);
            toast.addEventListener("mouseleave", Swal.resumeTimer);
          },
        });

        if (data.status === "error") {
          Toast.fire({
            html: '<div class="toast-content"></i>' + data.message + "</div>",
          });
        } else {
          settings.ajax.url = data.urlAjax;
          dataTablesRiwayatSoap.destroy();
          len = $("#tabel-riwayatsoap").find("thead").find("th").length;
          $("#tabel-riwayatsoap")
            .find("tbody")
            .html(
              "<tr>" +
                '<td colspan="' +
                len +
                '" class="text-center">Loading data...</td>' +
                "</tr>",
            );
          dataTablesRiwayatSoap = $("#tabel-riwayatsoap").DataTable(settings);

          /* Alert */
          Toast.fire({
            html: '<div class="toast-content"></i>' + data.message + "</div>",
          });
        }
      },
      error: function (jqXHR, textStatus, errorThrown) {
        /* Handle errors here */
        console.log("ERRORS: " + textStatus + " - " + errorThrown);
      },
    });
  });

  var frmEvaluasi = $(".simpan-tindakan-evaluasi");
  frmEvaluasi.submit(function (e) {
    e.preventDefault();

    var postData = $(".simpan-tindakan-evaluasi").serializeArray();
    postData.push({ name: "csrf_test_name", value: tokenHash });
    postData.push({
      name: "tgl_periksa_pasien",
      value: $("input[name=tgl_periksa_pasien]").val(),
    });
    postData.push({
      name: "jam_periksa_pasien",
      value: $("input[name=jam_periksa_pasien]").val(),
    });
    postData.push({
      name: "berat_badan_pasien",
      value: $("input[name=berat_badan_pasien]").val(),
    });
    postData.push({
      name: "tinggi_badan_pasien",
      value: $("input[name=tinggi_badan_pasien]").val(),
    });
    postData.push({
      name: "evaluasi_awal_pasien",
      value: $("textarea#evaluasi_awal_pasien").val(),
    });
    postData.push({
      name: "waktu_periksa_vital",
      value: $("input[name=waktu_periksa_vital]").val(),
    });
    postData.push({
      name: "pernafasan_vital",
      value: $("input[name=pernafasan_vital]").val(),
    });
    postData.push({
      name: "nadi_vital",
      value: $("input[name=nadi_vital]").val(),
    });
    postData.push({
      name: "tekanan_darah_vital",
      value: $("input[name=tekanan_darah_vital]").val(),
    });
    postData.push({
      name: "suhu_vital",
      value: $("input[name=suhu_vital]").val(),
    });
    postData.push({
      name: "nyeri_vital",
      value: $("input[name=nyeri_vital]").val(),
    });
    postData.push({ name: "no_reg", value: $("input[name=no_reg]").val() });

    $.ajax({
      url: module_url + "/ajaxSubmitTindakanEvaluasi",
      type: "POST",
      cache: false,
      dataType: "json",
      data: $.param(postData),
      success: function (data, textStatus, jqXHR) {
        console.log(data, textStatus, jqXHR, "status:", data.status);

        const Toast = Swal.mixin({
          toast: true,
          position: "top-end",
          showConfirmButton: false,
          timer: 5500,
          timerProgressBar: true,
          iconColor: "white",
          customClass: {
            popup: data.backcol + " text-light toast p-2",
          },
          didOpen: (toast) => {
            toast.addEventListener("mouseenter", Swal.stopTimer);
            toast.addEventListener("mouseleave", Swal.resumeTimer);
          },
        });

        if (data.status === "error") {
          Toast.fire({
            html: '<div class="toast-content"></i>' + data.message + "</div>",
          });
        } else {
          /* Load Ajax Datatables */
          settings.ajax.url = data.urlAjax;
          dataTablesRiwayatEvaluasi.destroy();
          len = $("#tabel-riwayatevaluasi").find("thead").find("th").length;
          $("#tabel-riwayatevaluasi")
            .find("tbody")
            .html(
              "<tr>" +
                '<td colspan="' +
                len +
                '" class="text-center">Loading data...</td>' +
                "</tr>",
            );
          dataTablesRiwayatEvaluasi = $("#tabel-riwayatevaluasi").DataTable(
            settingsEvaluasi,
          );
          /* Alert */
          Toast.fire({
            html: '<div class="toast-content"></i>' + data.message + "</div>",
          });
        }
      },
      error: function (jqXHR, textStatus, errorThrown) {
        /* Handle errors here */
        console.log("ERRORS: " + textStatus + " - " + errorThrown);
      },
    });
  });

  var frmObat = $(".simpan-tindakan-obat");
  frmObat.submit(function (e) {
    e.preventDefault();

    var postData = $(".simpan-tindakan-obat").serializeArray();
    postData.push({ name: "csrf_test_name", value: tokenHash });
    postData.push({
      name: "id_satuan_obat",
      value: $("input[name=id_satuan_obat]").val(),
    });
    postData.push({ name: "id_obat", value: $("input[name=id_obat]").val() });
    postData.push({
      name: "harga_jual_obat",
      value: $("input[name=harga_jual_obat]").val(),
    });
    postData.push({
      name: "qty_jual_obat",
      value: $("input[name=qty_jual_obat]").val(),
    });

    $.ajax({
      url: module_url + "/ajaxSubmitTindakanObat",
      type: "POST",
      cache: false,
      dataType: "json",
      data: $.param(postData),
      success: function (data, textStatus, jqXHR) {
        console.log(textStatus, jqXHR);

        /* Load Ajax Datatables */
        settingsObat.ajax.url = data.urlAjax;
        dataTablesRiwayatObat.destroy();
        len = $("#tabel-riwayatobat").find("thead").find("th").length;
        $("#tabel-riwayatobat")
          .find("tbody")
          .html(
            "<tr>" +
              '<td colspan="' +
              len +
              '" class="text-center">Loading data...</td>' +
              "</tr>",
          );
        dataTablesRiwayatObat = $("#tabel-riwayatobat").DataTable(settingsObat);

        /* Resep berubah -> panel telaah resep (cek-resep.js) menyegarkan diri. */
        $(document).trigger("resep:berubah");

        const Toast = Swal.mixin({
          toast: true,
          position: "top-end",
          showConfirmButton: false,
          timer: 3500,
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
      },
      error: function (jqXHR, textStatus, errorThrown) {
        /* Handle errors here */
        console.log("ERRORS: " + textStatus + " - " + errorThrown);
      },
    });
  });

  /* ============================================================
   * FORM TAMBAH TINDAKAN/LAYANAN
   * Typeahead master tindakan + simpan + hapus baris layanan.
   * ============================================================ */

  /* Notifikasi ringkas dengan warna mengikuti status jawaban server. */
  function toastLayanan(pesan, sukses) {
    Swal.mixin({
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: sukses ? 3500 : 5500,
      timerProgressBar: true,
      iconColor: "white",
      customClass: {
        popup: (sukses ? "bg-success" : "bg-danger") + " text-light toast p-2",
      },
      didOpen: (toast) => {
        toast.addEventListener("mouseenter", Swal.stopTimer);
        toast.addEventListener("mouseleave", Swal.resumeTimer);
      },
    }).fire({
      html:
        '<div class="toast-content"><i class="far ' +
        (sukses ? "fa-check-circle" : "fa-times-circle") +
        ' me-2"></i> ' +
        pesan +
        "</div>",
    });
  }

  /* Nama yang benar-benar dipilih dari daftar saran (bukan ketikan bebas). */
  let namaLayananTerpilih = "";

  /* Kosongkan isian form setelah tersimpan supaya tidak terkirim dobel.
     Dipanggil juga saat nama diketik ulang: kode lama harus ikut hilang. */
  function resetFormLayanan(kosongkanNama) {
    namaLayananTerpilih = "";

    if (kosongkanNama !== false) {
      if (typeof $("#nama_layanan").typeahead === "function") {
        $("#nama_layanan").typeahead("val", "");
      } else {
        $("#nama_layanan").val("");
      }
    }

    $("#kode_tindakan_layanan").val("");
    $("#kode_tindakan_format").val("");
    tampilkanDetailPaket(null);
  }

  /* Checklist "Tindakan Lab" menentukan sumber typeahead:
     dicentang  -> master tindakan jenis eksternal (laboratorium)
     tidak      -> jenis internal (layanan klinik) */
  function jenisTindakanLayanan() {
    return $("#is_lab").is(":checked") ? "eksternal" : "internal";
  }

  /* Detail isi paket lab di bawah Kode Tindakan. `item` = datum typeahead
     (punya `anggota` bila paket); null / non-paket = sembunyikan. Semua teks
     dari master, jadi diisi lewat .text() supaya ter-escape. */
  function tampilkanDetailPaket(item) {
    var $wrap = $("#wrap_detail_paket");
    if (!$wrap.length) return;

    var $list = $("#list_detail_paket").empty();
    if (!item || item.is_paket !== "ya") {
      $wrap.addClass("d-none");
      return;
    }

    var anggota = item.anggota || [];
    $("#judul_detail_paket").text(
      item.nama_tindakan + " — " + anggota.length + " tindakan lab",
    );

    if (!anggota.length) {
      $list.append(
        $("<li>")
          .addClass("list-group-item text-danger")
          .text("Paket belum memiliki tindakan lab. Lengkapi di menu Master Paket Lab."),
      );
    }

    anggota.forEach(function (a, i) {
      $list.append(
        $("<li>")
          .addClass("list-group-item d-flex justify-content-between align-items-center")
          .append(
            $("<span>")
              .append($("<span>").addClass("text-muted me-2").text(i + 1 + "."))
              .append(
                $("<span>").addClass("badge bg-info font-monospace me-2").text(a.kode_tindakan),
              )
              .append(document.createTextNode(a.nama_tindakan)),
          )
          .append(
            $("<span>")
              .addClass("badge bg-secondary")
              .attr("title", "Jumlah komponen pemeriksaan")
              .text(a.jumlah_komponen + " komponen"),
          ),
      );
    });

    $wrap.removeClass("d-none");
  }

  /* Checklist "Paket Lab" (hanya saat Tindakan Lab dicentang):
     dicentang  -> hanya paket lab
     tidak      -> tindakan lab biasa (default)
     Untuk layanan klinik tidak dikirim filter paket (string kosong). */
  function filterPaketLayanan() {
    if (jenisTindakanLayanan() !== "eksternal") return "";
    return $("#is_paket_lab").is(":checked") ? "ya" : "tidak";
  }

  /* Ganti checklist = ganti daftar sumber, jadi pilihan lama dibuang supaya
     tidak tersimpan kode dari daftar yang sudah tidak berlaku. */
  $(document).on("change", "#is_lab", function () {
    var lab = $(this).is(":checked");
    $("#wrap_is_paket_lab").toggleClass("d-none", !lab);
    if (!lab) $("#is_paket_lab").prop("checked", false);
    resetFormLayanan();
    $("#nama_layanan").focus();
  });

  $(document).on("change", "#is_paket_lab", function () {
    resetFormLayanan();
    $("#nama_layanan").focus();
  });

  if ($(".nama_layanan").length) {
    $(".nama_layanan")
      .typeahead(
        {
          hint: true,
          highlight: true,
          minLength: 1,
        },
        {
          display: function (item) {
            return item.nama_tindakan;
          },
          limit: 12,
          async: true,
          templates: {
            /* Sebutkan daftar mana yang dicari, supaya jelas kalau hasil kosong
               karena checklist Tindakan Lab salah posisi. */
            empty: function () {
              return (
                '<div class="empty">' +
                (filterPaketLayanan() === "ya"
                  ? "Paket laboratorium"
                  : jenisTindakanLayanan() === "eksternal"
                    ? "Tindakan laboratorium"
                    : "Tindakan klinik") +
                " tidak ditemukan!</div>"
              );
            },
            suggestion: function (item) {
              /* value berisi nama dari master, jadi di-escape lewat .text().
                 Saat checklist Tindakan Lab aktif (jenis eksternal), tampilkan
                 penanda Paket / Non Paket di depan nama tindakan. */
              var $div = $("<div>");
              if (jenisTindakanLayanan() === "eksternal") {
                var paket = item.is_paket === "ya";
                $div.append(
                  $("<span>")
                    .addClass("badge me-1 " + (paket ? "bg-primary" : "bg-light text-dark border"))
                    .text(paket ? "Paket" : "Non Paket"),
                );
              }
              $div.append(document.createTextNode(item.value));
              return $div.prop("outerHTML");
            },
          },
          source: function (query, processSync, processAsync) {
            return $.ajax({
              url: base_url + "master/rekammedis/tindakan-typeahead",
              dataType: "json",
              type: "POST",
              data: {
                max_rows: 15,
                q: query,
                jenis: jenisTindakanLayanan(),
                paket: filterPaketLayanan(),
                kode_cabang: $("#kode_cabang_layanan").val() || "",
                csrf_test_name: tokenHash,
              },
              beforeSend: function (xhr) {
                xhr.setRequestHeader("csrf_test_name", tokenHash);
              },
              success: function (data) {
                var return_list = [],
                  i = data.length;
                while (i--) {
                  /* Tarif sengaja tidak ditampilkan di form ini. */
                  return_list[i] = {
                    kode_tindakan: data[i].kode_tindakan,
                    nama_tindakan: data[i].nama_tindakan,
                    is_paket: data[i].is_paket || "tidak",
                    anggota: data[i].anggota || [],
                    value:
                      data[i].kode_tindakan + " - " + data[i].nama_tindakan,
                  };
                }
                return processAsync(return_list);
              },
              error: function (jqXHR, textStatus, errorThrown) {
                console.log("ERRORS: " + textStatus + " - " + errorThrown);
                return processAsync([]);
              },
            });
          },
        },
      )
      .on("typeahead:selected typeahead:autocompleted", function (e, datum) {
        namaLayananTerpilih = datum.nama_tindakan;

        $("#kode_tindakan_layanan").val(datum.kode_tindakan);
        $("#kode_tindakan_format").val(datum.kode_tindakan);
        tampilkanDetailPaket(datum);
      })
      /* Nama diubah lagi setelah memilih = pilihan lama tidak berlaku.
         Kodenya dibuang supaya tidak tersimpan layanan yang salah. */
      .on("input", function () {
        /* false = jangan ikut menghapus teks yang sedang diketik. */
        if ($(this).val() !== namaLayananTerpilih) resetFormLayanan(false);
      });
  }

  $(".simpan-tindakan-layanan").submit(function (e) {
    e.preventDefault();

    var $form = $(this);

    /* Kode kosong berarti nama diketik manual tanpa memilih saran. */
    if (!$("#kode_tindakan_layanan").val()) {
      toastLayanan(
        "Pilih tindakan/layanan dari daftar saran yang muncul",
        false,
      );
      return;
    }

    var postData = $form.serializeArray();
    postData.push({ name: "csrf_test_name", value: tokenHash });

    $form.find("button[type=submit], button:not([type])").prop("disabled", true);

    $.ajax({
      url: module_url + "/ajaxSubmitTindakanLayanan",
      type: "POST",
      cache: false,
      dataType: "json",
      data: $.param(postData),
      success: function (data) {
        if (data.status !== "success") {
          toastLayanan(data.message, false);
          return;
        }

        reloadTabelLayanan(data.urlAjax);
        resetFormLayanan();
        toastLayanan(data.message, true);
      },
      error: function (jqXHR, textStatus, errorThrown) {
        /* Handle errors here */
        console.log("ERRORS: " + textStatus + " - " + errorThrown);
        toastLayanan("Gagal menyimpan layanan: " + textStatus, false);
      },
      complete: function () {
        $form
          .find("button[type=submit], button:not([type])")
          .prop("disabled", false);
      },
    });
  });

  /* Tombol hapus dipasang delegated: barisnya digambar ulang tiap draw. */
  $(document).on("click", ".hapus-layanan", function (e) {
    e.preventDefault();

    var id = $(this).data("id");
    var nama = $(this).data("nama");

    bootbox.confirm({
      title: "Hapus Layanan",
      /* Nama berasal dari master data dan disisipkan sebagai HTML, jadi
         di-escape dulu lewat .text(). */
      message:
        "Apakah Anda yakin ingin menghapus layanan <b>" +
        $("<div>").text(nama).html() +
        "</b> ?",
      buttons: {
        cancel: { label: "Batal", className: "btn-secondary" },
        confirm: { label: "Hapus", className: "btn-danger" },
      },
      callback: function (setuju) {
        if (!setuju) return;

        $.ajax({
          url: module_url + "/ajaxHapusLayanan",
          type: "POST",
          cache: false,
          dataType: "json",
          data: { id: id, csrf_test_name: tokenHash },
          success: function (data) {
            if (data.status !== "success") {
              toastLayanan(data.message, false);
              return;
            }

            reloadTabelLayanan(data.urlAjax);
            toastLayanan(data.message, true);
          },
          error: function (jqXHR, textStatus, errorThrown) {
            /* Handle errors here */
            console.log("ERRORS: " + textStatus + " - " + errorThrown);
            toastLayanan("Gagal menghapus layanan: " + textStatus, false);
          },
        });
      },
    });
  });

  /* Hapus obat dari resep (form Tambah Obat).
     Stok tidak diubah di sini: pengurangan stok batch baru terjadi saat
     pembayaran di kasir (FEFO). Baris yang sudah masuk nota ditolak server. */
  $(document).on("click", ".hapus-obat", function (e) {
    e.preventDefault();

    var id = $(this).data("id");
    var nama = $(this).data("nama");
    var qty = $(this).data("qty");

    bootbox.confirm({
      title: "Hapus Obat",
      /* Nama obat berasal dari master dan disisipkan sebagai HTML. */
      message:
        "Hapus obat <b>" +
        $("<div>").text(nama).html() +
        "</b> (qty " +
        $("<div>").text(qty).html() +
        ") dari resep pasien ini?",
      buttons: {
        cancel: { label: "Batal", className: "btn-secondary" },
        confirm: { label: "Hapus", className: "btn-danger" },
      },
      callback: function (setuju) {
        if (!setuju) return;

        $.ajax({
          url: module_url + "/ajaxHapusObat",
          type: "POST",
          cache: false,
          dataType: "json",
          data: { id: id, csrf_test_name: tokenHash },
          success: function (data) {
            if (data.status !== "success") {
              toastLayanan(data.message, false);
              return;
            }

            dataTablesRiwayatObat.ajax.reload(null, false);
            /* Resep berubah -> panel telaah resep menyegarkan diri. */
            $(document).trigger("resep:berubah");
            toastLayanan(data.message, true);
          },
          error: function (jqXHR, textStatus, errorThrown) {
            console.log("ERRORS: " + textStatus + " - " + errorThrown);
            toastLayanan("Gagal menghapus obat: " + textStatus, false);
          },
        });
      },
    });
  });

  $(".tglPeriksa").flatpickr({
    dateFormat: "d-m-Y",
  });
  $(".jamPeriksa").flatpickr({
    enableTime: true,
    noCalendar: true,
    dateFormat: "H:i",
    time_24hr: true,
  });
  $(".jamVital").flatpickr({
    enableTime: true,
    noCalendar: true,
    dateFormat: "H:i",
    time_24hr: true,
  });

  /* SOAP Tindakan Assessment */
  /* Panel trimester ditampilkan per blok obstetri (blok asli maupun hasil clone), */
  /* jadi handler dipasang delegated dan dibatasi ke .obstetri-blok terdekat. */
  $(document).on("change", ".obstetri-blok .objstetri", function () {
    var blok = $(this).closest(".obstetri-blok");
    var data = $(this).val();

    blok.find(".object_1").toggle(data === "1");
    blok.find(".object_23").toggle(data === "2-3");
  });

  /* Clone Obstetri */
  /* Source: https://jsbin.com/xadedigapi/edit?html,output */
  $("#tambahCloneObstetri").click(function () {
    var r = (Math.random() + 1).toString(36).substring(2);

    var thing = $("#originalObstetri").clone();

    /* Hindari id kembar dengan blok asli/blok tersimpan */
    thing.find("[id]").removeAttr("id");
    thing.attr("id", "clonedDiv_" + r).addClass("cloned-div");
    thing.find(".tombolHapusObstetri").removeClass("d-none");

    /* Blok tambahan selalu mulai kosong; G/P/A ikut karena datanya milik pasien */
    thing
      .find("input[type=text]")
      .not("[name^='assestment|gravida']")
      .not("[name^='assestment|para']")
      .not("[name^='assestment|abortus']")
      .val("");
    thing.find("textarea").val("");
    thing.find(".objstetri").val("0");
    thing.find(".object_1, .object_23").hide();

    $(".clonedObstetri").append(thing);
  });

  $(document).on("click", ".tombolHapusObstetri", function () {
    $(this).closest(".obstetri-blok").remove();
  });

  /* Evaluasi Gizi - Minum Obat */
  $("#sedang_minum_obat_gizi")
    .on("change select2:select", function () {
      $("#nama_obat_ya").prop("disabled", $(this).val() !== "ya");
    })
    .trigger("change");

  /* Catatan: handler klik referensi ICD (.hint-icd9/.hint-icd10/.hint-kewanitaan) */
  /* + relokasi modal #modalIcdRef ke <body> ditangani di view a-halaman.php */
  /* (satu sumber, mencegah handler ganda & backdrop nyangkut). */

  /* Ganti Tindakan */
  $(document).on("click", ".btn.gantiTindakan", function () {
    id = $(this).attr("data-id");
    $bootbox = bootbox.dialog({
      title: "Ganti Layanan",
      message:
        '<div class="text-center text-secondary"><div class="spinner-border"></div></div>',
      buttons: {
        cancel: {
          label: "Batal",
        },
        success: {
          label: "Simpan",
          className: "btn-success submitGantiTindakan",
          callback: function () {
            $bootbox.find(".alert").remove();

            /* Validasi form */
            form = $bootbox.find("form")[0];

            var kode_tindakan = $bootbox
              .find("select[name='kode_tindakan']")
              .val();

            if (!kode_tindakan || kode_tindakan === "") {
              $bootbox.find(".modal-body").prepend(
                '<div class="alert alert-dismissible alert-danger" role="alert">' +
                  "Layanan wajib dipilih!" +
                  '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>'
              );
              return false;
            }

            $button_submit.prepend(
              '<i class="fas fa-circle-notch fa-spin me-2 fa-lg"></i>',
            );
            $button.prop("disabled", true);

            /* Submit Form */
            $.ajax({
              type: "POST",
              url: base_url + "tindakandokter/updateLayanan",
              data: new FormData(form),
              processData: false,
              contentType: false,
              dataType: "json",
              success: function (data) {
                console.log(data);

              /* Update CSRF token di semua form */
              if (data.csrf_test_name) {
                $('input[name="csrf_test_name"]').val(data.csrf_test_name);
              }

              if (data.message.status == "ok") {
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
                  html:
                    '<div class="toast-content"><i class="far fa-check-circle me-2"></i> ' +
                    data.message.message +
                    "</div>",
                });

                if (data.message.urlAjax == 'location.reload()') {
                  location.reload();
                }
				  
              } else {
                  $button_submit.find("i").remove();
                  $button.prop("disabled", false);
                  $bootbox
                    .find(".modal-body")
                    .prepend(
                      '<div class="alert alert-dismissible alert-danger" role="alert">' +
                        data.message.message +
                        '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>',
                    );
                }
              },
              error: function (xhr) {
                console.log(xhr.responseText);
                $button_submit.find("i").remove();
                $button.prop("disabled", false);

                var errorMsg = "Terjadi kesalahan pada server";
                try {
                  var response = JSON.parse(xhr.responseText);
                  /* Update CSRF token jika dikirim di response error */
                  if (response.csrf_test_name) {
                    $('input[name="csrf_test_name"]').val(response.csrf_test_name);
                  }
                  if (response.message && response.message.message) {
                    errorMsg = response.message.message;
                  }
                } catch (e) {
                  errorMsg = xhr.responseText || errorMsg;
                }

                $bootbox
                  .find(".modal-body")
                  .prepend(
                    '<div class="alert alert-dismissible alert-danger" role="alert">' +
                      errorMsg +
                      '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>',
                  );
              },
            });
            return false;
          },
        },
      },
    });

    $bootbox.find(".modal-dialog").css("max-width", "500px");
    var $button = $bootbox.find("button").prop("disabled", true);
    var $button_submit = $bootbox.find("button.submitGantiTindakan");

    $.get(
      base_url + "tindakandokter/ajaxKlikDetailKonfirmasiLayanan?no_reg=" + id,
      function (html) {
        $button.prop("disabled", false);
        $bootbox.find(".modal-body").empty().append(html);
      },
    ).fail(function (xhr) {
      $bootbox
        .find(".modal-body")
        .html(
          '<div class="alert alert-danger">Gagal memuat form: ' +
            xhr.statusText +
            "</div>",
        );
      $button.prop("disabled", false);
    });
  });

  /* Update Pasien */
  $(document).on("click", ".btn.updatePasien", function () {
    id = $(this).attr("data-id");
    $bootbox = bootbox.dialog({
      title: "Update Pasien",
      message:
        '<div class="text-center text-secondary"><div class="spinner-border"></div></div>',
      buttons: {
        cancel: {
          label: "Batal",
        },
        success: {
          label: "Simpan",
          className: "btn-success submitUpdatePasien",
          callback: function () {
            $bootbox.find(".alert").remove();

            /* Validasi form */
            form = $bootbox.find("form")[0];

            var nama_pasien = $bootbox.find("input[name='nama_pasien']").val();
            var nik = $bootbox.find("input[name='nik']").val();
            var tempat_lahir_ibu = $bootbox.find("input[name='tempat_lahir_ibu']").val();
            var tgl_lahir_ibu = $bootbox.find("input[name='tgl_lahir_ibu']").val();
            var no_hape_ibu = $bootbox.find("input[name='no_hape_ibu']").val();
            var id_wilayah_kelurahan = $bootbox.find("input[name='id_wilayah_kelurahan']").val();
            var status_nikah = $bootbox.find("select[name='status_nikah']").val();
            var status_negara = $bootbox.find("select[name='status_negara']").val();
            var alamat = $bootbox.find("textarea[name='alamat']").val() || $bootbox.find("input[name='alamat']").val();
            var kode_cabang = $bootbox.find("select[name='cabang_input']").val();

            if (!nama_pasien || nama_pasien.trim() === "") {
              $bootbox.find(".modal-body").prepend(
                '<div class="alert alert-dismissible alert-danger" role="alert">' +
                  "Nama Pasien wajib diisi!" +
                  '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>'
              );
              return false;
            }

            if (!nik || nik.trim() === "") {
              $bootbox.find(".modal-body").prepend(
                '<div class="alert alert-dismissible alert-danger" role="alert">' +
                  "NIK wajib diisi!" +
                  '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>'
              );
              return false;
            }

            if (!tempat_lahir_ibu || tempat_lahir_ibu.trim() === "") {
              $bootbox.find(".modal-body").prepend(
                '<div class="alert alert-dismissible alert-danger" role="alert">' +
                  "Tempat Lahir Ibu wajib diisi!" +
                  '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>'
              );
              return false;
            }

            if (!tgl_lahir_ibu || tgl_lahir_ibu.trim() === "") {
              $bootbox.find(".modal-body").prepend(
                '<div class="alert alert-dismissible alert-danger" role="alert">' +
                  "Tanggal Lahir Ibu wajib diisi!" +
                  '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>'
              );
              return false;
            }

            if (!no_hape_ibu || no_hape_ibu.trim() === "") {
              $bootbox.find(".modal-body").prepend(
                '<div class="alert alert-dismissible alert-danger" role="alert">' +
                  "No HP Ibu wajib diisi!" +
                  '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>'
              );
              return false;
            }

            if (!id_wilayah_kelurahan || id_wilayah_kelurahan.trim() === "") {
              $bootbox.find(".modal-body").prepend(
                '<div class="alert alert-dismissible alert-danger" role="alert">' +
                  "Kelurahan wajib dipilih!" +
                  '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>'
              );
              return false;
            }

            if (!status_nikah || status_nikah === "") {
              $bootbox.find(".modal-body").prepend(
                '<div class="alert alert-dismissible alert-danger" role="alert">' +
                  "Status Pernikahan wajib dipilih!" +
                  '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>'
              );
              return false;
            }

            if (!status_negara || status_negara === "") {
              $bootbox.find(".modal-body").prepend(
                '<div class="alert alert-dismissible alert-danger" role="alert">' +
                  "Status Negara wajib dipilih!" +
                  '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>'
              );
              return false;
            }

            if (!alamat || alamat.trim() === "") {
              $bootbox.find(".modal-body").prepend(
                '<div class="alert alert-dismissible alert-danger" role="alert">' +
                  "Alamat wajib diisi!" +
                  '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>'
              );
              return false;
            }

            if (!kode_cabang || kode_cabang.trim() === "") {
              $bootbox.find(".modal-body").prepend(
                '<div class="alert alert-dismissible alert-danger" role="alert">' +
                  "Kode Cabang wajib dipilih!" +
                  '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>'
              );
              return false;
            }

            $buttonPasien_submit.prepend(
              '<i class="fas fa-circle-notch fa-spin me-2 fa-lg"></i>',
            );
            $buttonPasien.prop("disabled", true);

            /* Submit Form */
            $.ajax({
              type: "POST",
              url: base_url + "master/pasien/ajaxUpdateDataPasien",
              data: new FormData(form),
              processData: false,
              contentType: false,
              dataType: "json",
              success: function (data) {
                console.log(data);

                if (data.msg.status == "ok") {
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
                    html:
                      '<div class="toast-content"><i class="far fa-check-circle me-2"></i> ' +
                      data.msg.content +
                      "</div>",
                  });

                  location.reload();
                } else {
                  $buttonPasien_submit.find("i").remove();
                  $buttonPasien.prop("disabled", false);
                  $bootbox
                    .find(".modal-body")
                    .prepend(
                      '<div class="alert alert-dismissible alert-danger" role="alert">' +
                        data.msg.content +
                        '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>',
                    );
                }
              },
              error: function (xhr) {
                console.log(xhr.responseText);
                $buttonPasien_submit.find("i").remove();
                $buttonPasien.prop("disabled", false);

                var errorMsg = "Terjadi kesalahan pada server";
                try {
                  var response = JSON.parse(xhr.responseText);
                  if (response.msg && response.msg.content) {
                    errorMsg = response.msg.content;
                  }
                } catch (e) {
                  errorMsg = xhr.responseText || errorMsg;
                }

                try {
                  /* Hapus event listener scroll yang sebelumnya */
                  window.removeEventListener('scroll', tabScrollHandler);

                  /* Tambahkan styling untuk form */
                  const form = document.querySelector('.soap-form');
                  if (form) {
                      form.style.display = 'grid';
                      form.style.gap = '20px';
                      form.style.maxWidth = '100%';
                      form.style.overflow = 'visible';
                  }

                  /* Tambahkan class untuk section-form */
                  document.querySelectorAll('.form-section').forEach(section => {
                      section.style.padding = '20px';
                      section.style.border = '1px solid #ddd';
                      section.style.borderRadius = '8px';
                      section.style.backgroundColor = '#f9f9f9';
                  });

                  /* Tambahkan styling untuk judul section */
                  document.querySelectorAll('.form-section h3').forEach(h3 => {
                      h3.style.marginTop = '0';
                      h3.style.color = '#333';
                      h3.style.fontSize = '1.2rem';
                  });

                  /* Tambahkan styling untuk form-group */
                  document.querySelectorAll('.form-group').forEach(group => {
                      group.style.marginBottom = '15px';
                  });

                  console.log('Form styling updated successfully');
              } catch (e) {
                  console.error('Error updating form styling:', e);
              }

                $bootbox
                  .find(".modal-body")
                  .prepend(
                    '<div class="alert alert-dismissible alert-danger" role="alert">' +
                      errorMsg +
                      '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>',
                  );
              },
            });
            return false;
          },
        },
      },
    });

    $bootbox.find(".modal-dialog").css("max-width", "100%");
    var $buttonPasien = $bootbox.find("button").prop("disabled", true);
    var $buttonPasien_submit = $bootbox.find("button.submitUpdatePasien");

    /* Show Form Pasien */
    $.get(
      base_url + "master/pasien/ajaxFormPasienBaru?id=" + id,
      function (html) {
        $buttonPasien.prop("disabled", false);
        $bootbox.find(".modal-body").empty().append(html);
      },
    ).fail(function (xhr) {
      $bootbox
        .find(".modal-body")
        .html(
          '<div class="alert alert-danger">Gagal memuat form: ' +
            xhr.statusText +
            "</div>",
        );
      $buttonPasien.prop("disabled", false);
    });
  });

  /* Ganti Dokter Popup */
  $(document).on("click", ".btn.gantiDokter", function () {
    id = $(this).attr("data-id");
    $bootbox = bootbox.dialog({
      title: '<i class="fa-solid fa-user-doctor me-1"></i> Ganti Dokter',
      message:
        '<div class="text-center text-secondary"><div class="spinner-border"></div></div>',
      buttons: {
        cancel: {
          label: "Batal",
        },
        success: {
          label: "Simpan",
          className: "btn-warning submitGantiDokter",
          callback: function () {
            $bootbox.find(".alert").remove();

            /* Validasi form */
            form = $bootbox.find("form")[0];

            var nik = $bootbox
              .find("select[name='nik']")
              .val();

            if (!nik || nik === "") {
              $bootbox.find(".modal-body").prepend(
                '<div class="alert alert-dismissible alert-danger" role="alert">' +
                  "Dokter wajib dipilih!" +
                  '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>'
              );
              return false;
            }

            $button_submit.prepend(
              '<i class="fas fa-circle-notch fa-spin me-2 fa-lg"></i>',
            );
            $button.prop("disabled", true);

            /* Submit Form */
            $.ajax({
              type: "POST",
              url: base_url + "tindakandokter/updateGantiDokter",
              data: new FormData(form),
              processData: false,
              contentType: false,
              dataType: "json",
              success: function (data) {
                console.log(data);

                if (data.message.status == "ok") {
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
                    html:
                      '<div class="toast-content"><i class="far fa-check-circle me-2"></i> ' +
                      data.message.message +
                      "</div>",
                  });

                  location.reload();
                } else {
                  $button_submit.find("i").remove();
                  $button.prop("disabled", false);
                  $bootbox
                    .find(".modal-body")
                    .prepend(
                      '<div class="alert alert-dismissible alert-danger" role="alert">' +
                        data.message.message +
                        '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>',
                    );
                }
              },
              error: function (xhr) {
                console.log(xhr.responseText);
                $button_submit.find("i").remove();
                $button.prop("disabled", false);

                var errorMsg = "Terjadi kesalahan pada server";
                try {
                  var response = JSON.parse(xhr.responseText);
                  if (response.message && response.message.message) {
                    errorMsg = response.message.message;
                  }
                } catch (e) {
                  errorMsg = xhr.responseText || errorMsg;
                }

                $bootbox
                  .find(".modal-body")
                  .prepend(
                    '<div class="alert alert-dismissible alert-danger" role="alert">' +
                      errorMsg +
                      '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>',
                  );
              },
            });
            return false;
          },
        },
      },
    });

    $bootbox.find(".modal-dialog").css("max-width", "500px");
    var $button = $bootbox.find("button").prop("disabled", true);
    var $button_submit = $bootbox.find("button.submitGantiTindakan");

    $.get(
      base_url + "tindakandokter/ajaxKlikGantiDokter?no_reg=" + id,
      function (html) {
        $button.prop("disabled", false);
        $bootbox.find(".modal-body").empty().append(html);
      },
    ).fail(function (xhr) {
      $bootbox
        .find(".modal-body")
        .html(
          '<div class="alert alert-danger">Gagal memuat form: ' +
            xhr.statusText +
            "</div>",
        );
      $button.prop("disabled", false);
    });
  });

  /* Collapse Riwayat Pendaftaran Pasien */
  /* Escape HTML agar aman ditampilkan dan tampil '-' jika kosong */
  function esc(val) {
    if (val === null || val === undefined || String(val).trim() === '') return '-';
    return String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* Bangun satu section SOAP (Subjective/Assessment/Plan) - rapi, teks berlabel */
  function soapSection(title, subtitle, fields) {
    var s = '';
    s += '<div class="mb-3">';
    s += '<div class="fw-bold text-uppercase small border-bottom pb-1 mb-2">' + esc(title);
    if (subtitle) s += ' <span class="text-muted">· ' + esc(subtitle) + '</span>';
    s += '</div>';
    for (var k = 0; k < fields.length; k++) {
      s += '<div class="mb-2 small">';
      s += '<div class="text-muted">' + esc(fields[k][0]) + '</div>';
      s += '<div class="fw-medium" style="white-space:pre-wrap;word-break:break-word;">' + esc(fields[k][1]) + '</div>';
      s += '</div>';
    }
    s += '</div>';
    return s;
  }

  /* Section Objective: tanda vital ringkas 2 kolom (nilainya pendek, bukan narasi) */
  function vitalSection(title, subtitle, fields) {
    var s = '';
    s += '<div class="mb-3">';
    s += '<div class="fw-bold text-uppercase small border-bottom pb-1 mb-2">' + esc(title);
    if (subtitle) s += ' <span class="text-muted">· ' + esc(subtitle) + '</span>';
    s += '</div>';
    s += '<div class="row g-2 small">';
    for (var k = 0; k < fields.length; k++) {
      /* Elemen ke-3 'full' untuk isian naratif (mis. kesimpulan USG) agar tidak sempit */
      var isFull = fields[k][2] === 'full';
      s += '<div class="' + (isFull ? 'col-12' : 'col-6') + '">';
      s += '<div class="text-muted">' + esc(fields[k][0]) + '</div>';
      s += '<div class="fw-medium" style="word-break:break-word;' + (isFull ? 'white-space:pre-wrap;' : '') + '">' + esc(fields[k][1]) + '</div>';
      s += '</div>';
    }
    s += '</div>';
    s += '</div>';
    return s;
  }

  /* Paging riwayat: nomor RM yang sedang ditampilkan + halaman aktif */
  var riwayatPaging = { nomor_rm: '', page: 1, perPage: 5 };

  /* Bar paging: info jumlah + tombol halaman (maks 5 nomor, digeser mengikuti halaman aktif) */
  function riwayatPagingHtml(info) {
    var page       = parseInt(info.page, 10) || 1;
    var perPage    = parseInt(info.per_page, 10) || riwayatPaging.perPage;
    var total      = parseInt(info.total, 10) || 0;
    var totalPages = parseInt(info.total_pages, 10) || 1;
    var start      = total === 0 ? 0 : ((page - 1) * perPage) + 1;
    var end        = Math.min(page * perPage, total);

    var s = '';
    s += '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2">';
    s += '<small class="text-muted">Menampilkan ' + start + '-' + end + ' dari ' + total + ' pendaftaran</small>';
    s += '<nav aria-label="Halaman riwayat pendaftaran"><ul class="pagination pagination-sm mb-0">';
    s += '<li class="page-item' + (page <= 1 ? ' disabled' : '') + '"><a class="page-link" href="#" data-page="' + (page - 1) + '" aria-label="Sebelumnya">&laquo;</a></li>';

    var last  = Math.min(totalPages, Math.max(1, page - 2) + 4);
    var first = Math.max(1, last - 4);
    for (var p = first; p <= last; p++) {
      s += '<li class="page-item' + (p === page ? ' active' : '') + '"><a class="page-link" href="#" data-page="' + p + '">' + p + '</a></li>';
    }

    s += '<li class="page-item' + (page >= totalPages ? ' disabled' : '') + '"><a class="page-link" href="#" data-page="' + (page + 1) + '" aria-label="Berikutnya">&raquo;</a></li>';
    s += '</ul></nav>';
    s += '</div>';
    return s;
  }

  function loadRiwayatPendaftaran(nomor_rm_sistem, page) {
    riwayatPaging.nomor_rm = nomor_rm_sistem;
    riwayatPaging.page     = page;
    $.ajax({
        url: base_url + "tindakandokter/ajaxRiwayatPendaftaranPasien",
        type: 'GET',
        data: { nomor_rm: nomor_rm_sistem, page: page, per_page: riwayatPaging.perPage },
        dataType: 'json',
        beforeSend: function() {
            $('#loadingRiwayat').show();
            $('#listRiwayatPasien').hide().empty();
            $('#emptyRiwayat').hide();
            $('#pagingRiwayatPasien').hide().empty();
        },
        success: function(response) {
            console.log("AJAX Success Response:", response);
            $('#loadingRiwayat').hide();
            if (response.data && response.data.length > 0) {
                var html = '';
                /* no_reg yang sedang dibuka (dari hidden input; fallback ke query URL) */
                var currentNoReg = ($('#no_reg').val() || $('input[name=no_reg]').val() || '').toString().trim();
                if (currentNoReg === '') {
                    var mNoReg = window.location.search.match(/[?&]no_reg=([^&]+)/);
                    if (mNoReg) currentNoReg = decodeURIComponent(mNoReg[1]).trim();
                }
                $.each(response.data, function(i, item) {
                    var statusBadge = '';
                    switch(item.status_layanan) {
                        case 'daftar': statusBadge = '<span class="badge bg-warning text-dark">Daftar</span>'; break;
                        case 'dokter': statusBadge = '<span class="badge bg-info">Dokter</span>'; break;
                        case 'selesai': statusBadge = '<span class="badge bg-success">Selesai</span>'; break;
                        default: statusBadge = '<span class="badge bg-secondary">' + (item.nama_dokter || '-') + '</span>';
                    }
                    /* Tandai baris yang no_reg-nya sedang dibuka sebagai 'active' */
                    var isActive = currentNoReg !== '' && (item.nomor_register || '').toString().trim() === currentNoReg;
                    var activeBadge = isActive ? '<span class="badge bg-success ms-auto">Active</span>' : '';
                    html += '<div class="accordion-item' + (isActive ? ' border border-success' : '') + '">';
                    html += '<h2 class="accordion-header" id="headingRiwayat' + i + '">';
                    html += '<button class="accordion-button collapsed py-2 px-3' + (isActive ? ' bg-success bg-opacity-10' : '') + '" type="button" data-bs-toggle="collapse" data-bs-target="#collapseRiwayat' + i + '" aria-expanded="false" aria-controls="collapseRiwayat' + i + '">';
                    html += '<div class="d-flex flex-wrap align-items-center gap-2 w-100 small">';
                    html += '<span class="fw-semibold text-primary">' + (item.nomor_register || '-') + '</span>';
                    html += '<span class="text-muted">' + (item.tgl_masuk || '-') + '</span>';
                    html += '<span class="badge bg-light text-dark border">' + (item.nama_tindakan || '-') + '</span>';
                    html += '<span class="badge bg-light text-dark border">' + (item.nama_dokter || '-') + '</span>';
                    html += activeBadge;
                    html += '</div>';
                    html += '</button>';
                    html += '</h2>';
                    html += '<div id="collapseRiwayat' + i + '" class="accordion-collapse collapse" aria-labelledby="headingRiwayat' + i + '" data-bs-parent="#listRiwayatPasien">';
                    html += '<div class="accordion-body p-3">';

                    /* --- Ringkasan Pendaftaran --- */
                    html += '<div class="row g-2 small mb-3">';
                    html += '<div class="col-6 col-md-3"><span class="text-muted">No. Registrasi</span><div class="fw-medium">' + esc(item.nomor_register) + '</div></div>';
                    html += '<div class="col-6 col-md-3"><span class="text-muted">Tanggal Daftar</span><div class="fw-medium">' + esc(item.tgl_masuk) + '</div></div>';
                    html += '<div class="col-6 col-md-3"><span class="text-muted">Layanan</span><div class="fw-medium">' + esc(item.nama_tindakan) + '</div></div>';
                    html += '<div class="col-6 col-md-3"><span class="text-muted">Jenis Periksa</span><div class="fw-medium">' + esc(item.jenis_periksa) + '</div></div>';
                    html += '<div class="col-6 col-md-3"><span class="text-muted">Dokter</span><div class="fw-medium">' + esc(item.nama_dokter) + '</div></div>';
                    html += '<div class="col-6 col-md-3"><span class="text-muted">Cabang</span><div class="fw-medium">' + esc(item.nama_cabang) + '</div></div>';
                    html += '<div class="col-6 col-md-3"><span class="text-muted">Status</span><div>' + statusBadge + '</div></div>';
                    html += '</div>';

                    /* --- SOAP lengkap: Subjective / Objective / Assessment / Plan (grid 2x2) --- */
                    html += '<div class="row g-3">';
                    html += '<div class="col-12 col-md-6">' + soapSection('Subjective', 'ANAMNESA', [
                        ['Keluhan Utama', item.keluhan_utama],
                        ['Riwayat Penyakit', item.riwayat_penyakit]
                    ]) + '</div>';
                    html += '<div class="col-12 col-md-6">' + vitalSection('Objective', 'TANDA VITAL', [
                        /* ['Kesadaran', item.kesadaran], */
                        ['Tekanan Darah (mmHg)', item.tekanan_darah],
                        ['Nadi (x/menit)', item.nadi],
                        ['Frekuensi Napas (x/menit)', item.frekuensi_napas],
                        ['Suhu Tubuh (°C)', item.suhu_tubuh],
                        ['TFU (cm)', item.tfu],
                        ['Tinggi Badan (cm)', item.tinggi_badan],
                        ['Berat Badan (kg)', item.berat_badan],
                        ['Obstetri Trimester', item.obstetri_trimester],
                        ['Kesimpulan USG', item.kesimpulan_usg, 'full']
                    ]) + '</div>';
                    html += '<div class="col-12 col-md-6">' + soapSection('Assessment', '', [
                        /* ['ICD 10 (Diagnosa)', item.icd10],
                        ['ICD 9 (Tindakan)', item.icd9], */
                        ['Diagnosa Primer', item.diagnosa_primer]
                    ]) + '</div>';
                    html += '<div class="col-12 col-md-6">' + soapSection('Plan', '', [
                        ['Keterangan Lain', item.keterangan_lain]
                    ]) + '</div>';
                    html += '</div>';

                    html += '</div>';
                    html += '</div>';
                    html += '</div>';
                });
                $('#listRiwayatPasien').html(html).show();

                /* Bar paging hanya perlu tampil bila datanya lebih dari satu halaman */
                var info = response.pagination || {};
                riwayatPaging.page = parseInt(info.page, 10) || page;
                if ((parseInt(info.total_pages, 10) || 1) > 1) {
                    $('#pagingRiwayatPasien').html(riwayatPagingHtml(info)).show();
                }

                /* Balik ke atas daftar supaya halaman baru langsung terlihat */
                $('#scrollRiwayatPasien').scrollTop(0);
            } else {
                $('#emptyRiwayat').show();
            }
        },
        error: function(xhr, status, error) {
            console.error("AJAX Error:", status, error, xhr);
            $('#loadingRiwayat').hide();
            $('#emptyRiwayat').show();
        }
    });
  }

  $(document).on("click", "[data-bs-target='#collapseRiwayatPendaftaran'], .collapseRiwayatPendaftaran", function (e) {
    loadRiwayatPendaftaran($(this).data('nomor_rm_sistem'), 1);
  });

  $(document).on("click", "#pagingRiwayatPasien .page-link", function (e) {
    e.preventDefault();
    if ($(this).closest('.page-item').hasClass('disabled') || $(this).closest('.page-item').hasClass('active')) return;
    var page = parseInt($(this).data('page'), 10);
    if (!page || page < 1) return;
    loadRiwayatPendaftaran(riwayatPaging.nomor_rm, page);
  });

  /* ===== SOAP: pengingat resep obat (#soapResepReminder) =====
     Server hanya merender pengingat bila belum ada obat. Halaman bisa basi
     (obat diinput di tab lain / kembali lewat tombol Back), jadi jumlah resep
     dicek ulang saat halaman tampil lagi dan pengingat disembunyikan bila > 0. */
  (function initSoapResepReminder() {
    var el = document.getElementById("soapResepReminder");
    if (!el) return;

    function cek() {
      if (el.classList.contains("d-none")) return;
      $.getJSON(el.getAttribute("data-url")).done(function (res) {
        if (res && parseInt(res.jumlah, 10) > 0) el.classList.add("d-none");
      });
    }

    window.addEventListener("pageshow", function (e) {
      if (e.persisted) cek(); /* dipulihkan dari bfcache (tombol Back) */
    });
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") cek();
    });
  })();

  /* ===== SOAP: navigasi scroll (pengganti tab) ===== */
  (function initSoapScrollNav() {
    var $scroll = $("#soapScroll");
    if (!$scroll.length) return;

    var $links = $(".soap-quicknav-link");

    /* Klik quick-nav: smooth scroll ke section terkait */
    $links.on("click", function (e) {
      e.preventDefault();
      var targetId = $(this).attr("href");
      var $target = $(targetId);
      if (!$target.length) return;

      var top = $target.offset().top - 80; /* offset agar tidak ketutup navbar/quicknav */
      $("html, body").animate({ scrollTop: top }, 350);
    });

    /* Highlight quick-nav sesuai section yang sedang terlihat */
    var blocks = $(".soap-block").toArray();
    if ("IntersectionObserver" in window && blocks.length) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var id = entry.target.getAttribute("id");
              $links.removeClass("active");
              $links
                .filter('[href="#' + id + '"]')
                .addClass("active");
            }
          });
        },
        { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
      );
      blocks.forEach(function (b) {
        observer.observe(b);
      });
    }
  })();

  /* =========================================================================
     MODAL REFERENSI ICD (#modalIcdRef) pada tab Assessment (SOAP)
     Markup ada di app/Views/themes/modern/tindakan/medis/soap/a-halaman.php.
     Daftar isi modal diambil dari tabel icdcustom lewat endpoint
     master/rekammedis/icd-custom, dan bisa ditambah lewat tombol "Tambah".
     ========================================================================= */
  (function () {
    var modalEl = document.getElementById("modalIcdRef");
    if (!modalEl) return;

    /* Cegah duplikat: bila partial pernah termuat lebih dari sekali, buang
       modal lama yang sudah dipindah ke <body> agar hanya ada satu instance.
       Duplikat id membuat data-api Bootstrap & .hide() menyasar elemen yang
       salah, sehingga backdrop instance yang aktif tak pernah dibersihkan. */
    document.querySelectorAll("body > #modalIcdRef").forEach(function (old) {
      if (old !== modalEl) {
        var inst = bootstrap.Modal.getInstance(old);
        if (inst) inst.dispose();
        old.remove();
      }
    });

    /* Pindahkan modal ke <body>. Modal ini aslinya bersarang di dalam
       .tab-pane / card yang bertumpuk, sehingga transitionend modal kadang
       tidak terpicu dan backdrop nyangkut (event hidden.bs.modal tak jalan). */
    if (modalEl.parentNode !== document.body) {
      document.body.appendChild(modalEl);
    }

    var URL_LIST = base_url + "master/rekammedis/icd-custom";
    var URL_SIMPAN = base_url + "master/rekammedis/icd-custom-simpan";

    /* Field tujuan saat item daftar diklik, per kelompok. Kewanitaan tetap
       berupa kode diagnosa (ICD-10) sehingga diarahkan ke input diagnosa. */
    var TARGET_FIELD = {
      1: "#kode_tindakan",
      2: "#diagnosa_sekunder",
      3: "#diagnosa_sekunder",
    };

    /* Token CSRF dirotasi server tiap POST (Config\Security::$regenerate),
       jadi tokenHash diperbarui dari header X-CSRF-TOKEN yang dikirim
       CSRFInitFilter pada setiap response. */
    if (!window.icdCsrfSyncBound) {
      window.icdCsrfSyncBound = true;

      $(document).ajaxComplete(function (event, xhr) {
        var token = xhr.getResponseHeader("X-CSRF-TOKEN");
        if (!token) return;
        tokenHash = token;
        $("input[name=csrf_test_name]").val(token);
        $(".csrf_token").val(token);
      });

      /* Script lain (app.js dll) menyimpan token sekali saat load sehingga
         basi begitu ada POST lain. Nilai token pada request POST berikutnya
         ditimpa dengan token terbaru supaya tidak ditolak 403. */
      $(document).ajaxSend(function (event, xhr, settings) {
        if (!tokenHash) return;
        var metode = (settings.type || "GET").toUpperCase();
        if (
          metode !== "POST" &&
          metode !== "PUT" &&
          metode !== "PATCH" &&
          metode !== "DELETE"
        )
          return;
        xhr.setRequestHeader("X-CSRF-TOKEN", tokenHash);
        if (
          typeof settings.data === "string" &&
          settings.data.indexOf("csrf_test_name=") !== -1
        ) {
          settings.data = settings.data.replace(
            /csrf_test_name=[^&]*/g,
            "csrf_test_name=" + encodeURIComponent(tokenHash)
          );
        }
      });
    }

    var $papers = $(modalEl).find(".notepad-paper");
    var $formTambah = $(modalEl).find("#formIcdTambah");
    var $pesan = $(modalEl).find("#icdTambahPesan");
    var sudahDimuat = false;
    var typeaheadSiap = false;

    function kelompokTerpilih() {
      return String($(modalEl).find("#icdTambahKelompok").val() || "2");
    }

    /* Sumber typeahead mengikuti dropdown kelompok: ICD 9 (Tindakan) -> master
       icd9, ICD 10 (Diagnosa) & Kewanitaan -> master icd10 (kode kewanitaan
       memang berupa kode ICD-10). */
    function urlTypeahead(kelompok) {
      return (
        base_url +
        (kelompok === "1"
          ? "master/rekammedis/icd9-typeahead"
          : "master/rekammedis/icd10-typeahead")
      );
    }

    function setKode(nilai) {
      var $kode = $(modalEl).find("#icdTambahKode");
      if (typeaheadSiap) {
        $kode.typeahead("val", nilai);
      } else {
        $kode.val(nilai);
      }
    }

    function siapkanTypeahead() {
      if (typeaheadSiap) return;

      var $kode = $(modalEl).find("#icdTambahKode");
      if (!$kode.length || typeof $kode.typeahead !== "function") return;

      var timerKetik = null,
        xhrAktif = null;

      $kode
        .typeahead(
          {
            hint: false,
            highlight: true,
            minLength: 1,
          },
          {
            display: function (item) {
              return item.kode;
            },
            limit: 12,
            async: true,
            templates: {
              empty: '<div class="tt-suggestion text-muted">Data ICD tidak ditemukan</div>',
              suggestion: function (item) {
                return $("<div></div>")
                  .text(item.kode + " - " + item.nama)
                  .prop("outerHTML");
              },
            },
            source: function (query, processSync, processAsync) {
              /* Debounce + batalkan request lama, sama dengan sumberIcd di app.js. */
              if (timerKetik) clearTimeout(timerKetik);
              if (xhrAktif && xhrAktif.readyState !== 4) xhrAktif.abort();
              timerKetik = setTimeout(function () {
                xhrAktif = $.ajax({
                  url: urlTypeahead(kelompokTerpilih()),
                  dataType: "json",
                  type: "POST",
                  timeout: 15000,
                  data: { q: query, csrf_test_name: tokenHash },
                  beforeSend: function (xhr) {
                    xhr.setRequestHeader("X-CSRF-TOKEN", tokenHash);
                  },
                  success: function (data) {
                    var hasil = [];
                    (data || []).forEach(function (row) {
                      hasil.push({ kode: row.kode, nama: row.nama });
                    });
                    processAsync(hasil);
                  },
                  /* Tanpa ini ikon loading berputar terus saat request gagal. */
                  error: function (xhr, status) {
                    if (status !== "abort") processAsync([]);
                  },
                });
              }, 300);
            },
          }
        )
        .on("typeahead:selected typeahead:autocompleted", function (e, datum) {
          if (!datum) return;
          $(modalEl).find("#icdTambahNama").val(datum.nama);
        })
        .on("typeahead:asyncrequest", function (e) {
          $(e.target).addClass("sLoading");
        })
        .on("typeahead:asynccancel typeahead:asyncreceive", function (e) {
          $(e.target).removeClass("sLoading");
        });

      typeaheadSiap = true;
    }

    function tulisPesan(teks, sukses) {
      if (!teks) {
        $pesan
          .addClass("d-none")
          .removeClass("alert-success alert-danger")
          .text("");
        return;
      }
      $pesan
        .removeClass("d-none alert-success alert-danger")
        .addClass(sukses ? "alert-success" : "alert-danger")
        .text(teks);
    }

    function tulisInfo($paper, teks) {
      $paper.empty().append($('<div class="icd-info"></div>').text(teks));
    }

    function render(rows) {
      $papers.each(function () {
        var $paper = $(this);
        var kelompok = String($paper.data("kelompok"));
        var isi = (rows || []).filter(function (row) {
          return String(row.kelompok) === kelompok;
        });

        if (!isi.length) {
          tulisInfo(
            $paper,
            'Belum ada data. Klik tombol "Tambah" di pojok kanan atas untuk menambahkan.'
          );
          return;
        }

        $paper.empty();
        isi.forEach(function (row) {
          var label = row.kode + " - " + row.nama;
          $('<a href="#" class="hint-icd"></a>')
            .attr("data-target", TARGET_FIELD[kelompok] || "#diagnosa_sekunder")
            .attr("data-value", label)
            .attr("title", row.nama)
            .text(label)
            .appendTo($paper);
        });
      });
    }

    function muatData(paksa) {
      if (sudahDimuat && !paksa) return;

      $papers.each(function () {
        tulisInfo($(this), "Memuat data...");
      });

      $.ajax({
        url: URL_LIST,
        type: "GET",
        dataType: "json",
        data: { t: new Date().getTime() },
      })
        .done(function (rows) {
          sudahDimuat = true;
          render(Array.isArray(rows) ? rows : []);
        })
        .fail(function () {
          $papers.each(function () {
            tulisInfo($(this), "Gagal memuat data referensi ICD.");
          });
        });
    }

    function simpan() {
      var $tombol = $(modalEl).find("#btnIcdSimpan");
      var kode = $.trim($(modalEl).find("#icdTambahKode").val());
      var nama = $.trim($(modalEl).find("#icdTambahNama").val());
      var kelompok = kelompokTerpilih();

      if (!kode || !nama) {
        tulisPesan("Kode dan nama wajib diisi", false);
        return;
      }

      $tombol.prop("disabled", true);
      tulisPesan("", false);

      $.ajax({
        url: URL_SIMPAN,
        type: "POST",
        dataType: "json",
        data: {
          kode: kode,
          nama: nama,
          kelompok: kelompok,
          csrf_test_name: tokenHash,
        },
        beforeSend: function (xhr) {
          xhr.setRequestHeader("X-CSRF-TOKEN", tokenHash);
        },
      })
        .done(function (res) {
          tulisPesan((res && res.message) || "Data ICD tersimpan", true);
          setKode("");
          $(modalEl).find("#icdTambahNama").val("");
          muatData(true);

          /* Pindah ke tab sesuai kelompok data yang baru disimpan. */
          var target =
            kelompok === "1"
              ? "#pane-icd9"
              : kelompok === "3"
              ? "#pane-kewanitaan"
              : "#pane-icd10";
          var trigger = modalEl.querySelector(
            '.nav-tabs [data-bs-target="' + target + '"]'
          );
          if (trigger) bootstrap.Tab.getOrCreateInstance(trigger).show();
        })
        .fail(function (xhr) {
          var pesan =
            (xhr.responseJSON && xhr.responseJSON.message) ||
            "Gagal menyimpan data ICD";
          tulisPesan(pesan, false);
        })
        .always(function () {
          $tombol.prop("disabled", false);
        });
    }

    /* Isi field dari daftar referensi, lalu tutup modal. */
    $(document)
      .off("click.hintIcd", "#modalIcdRef .hint-icd")
      .on("click.hintIcd", "#modalIcdRef .hint-icd", function (e) {
        e.preventDefault();
        var $btn = $(this);
        var $target = $($btn.data("target"));
        var value = $btn.data("value");
        if ($target.length) {
          /* Sinkronkan dengan typeahead bila terinisialisasi. */
          if (typeof $target.typeahead === "function") {
            $target.typeahead("val", value);
          } else {
            $target.val(value);
          }
          $target.trigger("change");
        }
        bootstrap.Modal.getOrCreateInstance(modalEl).hide();
      });

    /* Bind listener modal sekali saja (guard) agar tidak menumpuk. */
    if (!modalEl.dataset.icdBound) {
      modalEl.dataset.icdBound = "1";

      $(modalEl).on("click", "#btnIcdTambah", function () {
        tulisPesan("", false);
        $formTambah.toggleClass("d-none");
        if (!$formTambah.hasClass("d-none")) {
          siapkanTypeahead();
          $(modalEl).find("#icdTambahKode").trigger("focus");
        }
      });

      /* Ganti kelompok = ganti sumber typeahead, isian lama dikosongkan. */
      $(modalEl).on("change", "#icdTambahKelompok", function () {
        tulisPesan("", false);
        setKode("");
        $(modalEl).find("#icdTambahNama").val("");
      });

      $(modalEl).on("click", "#btnIcdBatal", function () {
        tulisPesan("", false);
        $formTambah.addClass("d-none");
      });

      $(modalEl).on("click", "#btnIcdSimpan", function () {
        simpan();
      });

      /* Enter hanya pada input nama. Enter di input kode dipakai typeahead
         untuk memilih saran, jadi jangan diserobot jadi simpan. */
      $(modalEl).on("keydown", "#icdTambahNama", function (e) {
        if (e.which === 13) {
          e.preventDefault();
          simpan();
        }
      });

      /* Muat data referensi + aktifkan tab sesuai tombol pemicu modal. */
      modalEl.addEventListener("show.bs.modal", function (event) {
        muatData(false);
        siapkanTypeahead();

        var tab = event.relatedTarget && event.relatedTarget.dataset.bsTab;
        if (!tab) return;
        var selector =
          tab === "icd9"
            ? '[data-bs-target="#pane-icd9"]'
            : '[data-bs-target="#pane-icd10"]';
        var trigger = modalEl.querySelector(".nav-tabs " + selector);
        if (trigger) bootstrap.Tab.getOrCreateInstance(trigger).show();
      });

      /* Jaring pengaman: setelah modal ditutup, pastikan backdrop & state body
         benar-benar bersih agar backdrop tidak nyangkut. */
      modalEl.addEventListener("hidden.bs.modal", function () {
        $formTambah.addClass("d-none");
        tulisPesan("", false);

        /* Jangan bersihkan bila masih ada modal lain yang terbuka. */
        if (document.querySelector(".modal.show")) return;
        document.querySelectorAll(".modal-backdrop").forEach(function (b) {
          b.remove();
        });
        document.body.classList.remove("modal-open");
        document.body.style.removeProperty("overflow");
        document.body.style.removeProperty("padding-right");
      });
    }
  })();

});
