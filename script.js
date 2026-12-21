
var envanterListesi = [];

var ornekCihazlar = [
    {
        ad: "Cisco Catalyst 2960",
        tur: "Switch",
        katman: "Katman 2 - Veri Bağlantı",
        ip: "192.168.1.10",
        mac: "00:1A:2B:3C:4D:5E",
        bolge: "LAN",
        not: "24 Port RJ-45, K-PC LAB2",
        durum: "Aktif"
    },
    {
        ad: "MikroTik RB4011",
        tur: "Router",
        katman: "Katman 3 - Ağ",
        ip: "192.168.1.1",
        mac: "D4:CA:6D:11:22:33",
        bolge: "WAN",
        not: "Varsayılan Ağ Geçidi (Default Gateway)",
        durum: "Aktif"
    },
    {
        ad: "FortiGate 60F",
        tur: "Firewall",
        katman: "Katman 3 - Ağ",
        ip: "10.0.0.1",
        mac: "08:5B:0E:77:88:99",
        bolge: "DMZ",
        not: "Web ve DNS sunucu koruması",
        durum: "Aktif"
    },
    {
        ad: "UniFi AP AC Pro",
        tur: "Access Point",
        katman: "Katman 2 - Veri Bağlantı",
        ip: "192.168.1.25",
        mac: "78:8A:20:AA:BB:CC",
        bolge: "WLAN",
        not: "2.4GHz / 5GHz Kablosuz Erişim",
        durum: "Pasif"
    }
];

function setCookie(cname, cvalue, exdays) {
    var d = new Date();
    d.setTime(d.getTime() + (exdays * 24 * 60 * 60 * 1000));
    var expires = "expires=" + d.toUTCString();
    document.cookie = cname + "=" + encodeURIComponent(cvalue) + ";" + expires + ";path=/";
}

function getCookie(cname) {
    var name = cname + "=";
    var decodedCookie = decodeURIComponent(document.cookie);
    var ca = decodedCookie.split(';');
    for (var i = 0; i < ca.length; i++) {
        var c = ca[i];
        while (c.charAt(0) === ' ') {
            c = c.substring(1);
        }
        if (c.indexOf(name) === 0) {
            return c.substring(name.length, c.length);
        }
    }
    return "";
}

function envanteriCerezdenYukle() {
    var kayitliVeri = getCookie("agEnvanter");
    if (kayitliVeri !== "") {
        envanterListesi = JSON.parse(kayitliVeri);
    } else {
        envanterListesi = JSON.parse(JSON.stringify(ornekCihazlar));
        envanteriCerezeKaydet();
    }
}

function envanteriCerezeKaydet() {
    setCookie("agEnvanter", JSON.stringify(envanterListesi), 30);
}

function sayfayiBaslat() {
    envanteriCerezdenYukle();
    envanteriListele();
    console.log("Ağ Cihazları Envanter Sistemi başlatıldı.");
}

function envanteriListele() {
    var tabloGovdesi = document.getElementById("envanterTablosu");
    var aramaMetni = document.getElementById("aramaKutusu").value.toLowerCase();
    var secilenTur = document.getElementById("turFiltre").value;
    var secilenDurum = document.getElementById("durumFiltre").value;

    var htmlIcerik = "";
    var siraNo = 0;

    for (var i = 0; i < envanterListesi.length; i++) {
        var cihaz = envanterListesi[i];

        var metinUyuyor =
            cihaz.ad.toLowerCase().indexOf(aramaMetni) !== -1 ||
            cihaz.ip.toLowerCase().indexOf(aramaMetni) !== -1 ||
            cihaz.mac.toLowerCase().indexOf(aramaMetni) !== -1;

        var turUyuyor = (secilenTur === "Tumu" || cihaz.tur === secilenTur);
        var durumUyuyor = (secilenDurum === "Tumu" || cihaz.durum === secilenDurum);

        if (metinUyuyor && turUyuyor && durumUyuyor) {
            siraNo++;
            var durumSinifi = (cihaz.durum === "Aktif") ? "etiket-aktif" : "etiket-pasif";

            htmlIcerik += "<tr>";
            htmlIcerik += "<td>" + siraNo + "</td>";
            htmlIcerik += "<td><img src='" + cihazGorseliGetir(cihaz.tur) + "' alt='" + cihaz.tur + "' class='cihaz-ikon'><strong>" + cihaz.ad + "</strong></td>";
            htmlIcerik += "<td>" + cihaz.tur + "</td>";
            htmlIcerik += "<td>" + cihaz.katman + "</td>";
            htmlIcerik += "<td>" + cihaz.ip + "</td>";
            htmlIcerik += "<td>" + cihaz.mac + "</td>";
            htmlIcerik += "<td>" + cihaz.bolge + "</td>";
            htmlIcerik += "<td>" + cihaz.not + "</td>";
            htmlIcerik += "<td><span class='etiket " + durumSinifi + "'>" + cihaz.durum + "</span></td>";
            htmlIcerik += "<td>";
            htmlIcerik += "<button type='button' class='btn btn-kucuk btn-durum' onclick='durumDegistir(" + i + ")' title='Durumu Değiştir'><i class='fa fa-exchange'></i></button>";
            htmlIcerik += "<button type='button' class='btn btn-kucuk btn-sil' onclick='cihazSil(" + i + ")' title='Cihazı Sil'><i class='fa fa-trash'></i></button>";
            htmlIcerik += "</td>";
            htmlIcerik += "</tr>";
        }
    }

    if (siraNo === 0) {
        htmlIcerik = "<tr><td colspan='10' style='text-align:center;'>Kriterlere uygun ağ cihazı bulunamadı.</td></tr>";
    }

    tabloGovdesi.innerHTML = htmlIcerik;
    ozetGuncelle();
}

function ozetGuncelle() {
    var toplam = envanterListesi.length;
    var aktif = 0;
    var pasif = 0;
    var dmz = 0;

    for (var i = 0; i < envanterListesi.length; i++) {
        if (envanterListesi[i].durum === "Aktif") {
            aktif++;
        } else {
            pasif++;
        }

        if (envanterListesi[i].bolge === "DMZ" || envanterListesi[i].bolge === "WAN") {
            dmz++;
        }
    }

    document.getElementById("toplamSayi").innerHTML = toplam;
    document.getElementById("aktifSayi").innerHTML = aktif;
    document.getElementById("pasifSayi").innerHTML = pasif;
    document.getElementById("dmzSayi").innerHTML = dmz;
}

function cihazEkle() {
    var ad = document.getElementById("cihazAdi").value.trim();
    var tur = document.getElementById("cihazTuru").value;
    var ip = document.getElementById("ipAdresi").value.trim();
    var mac = document.getElementById("macAdresi").value.trim();
    var katman = document.getElementById("osiKatmani").value;
    var bolge = document.getElementById("agBolgesi").value;
    var not = document.getElementById("portNot").value.trim();

    var durum = "Aktif";
    if (document.getElementById("durumPasif").checked) {
        durum = "Pasif";
    }

    if (ad === "" || ip === "" || mac === "") {
        window.alert("Lütfen Cihaz Adı, IPv4 Adresi ve MAC Adresi alanlarını doldurun!");
        return;
    }

    if (not === "") {
        not = "-";
    }

    var yeniCihaz = {
        ad: ad,
        tur: tur,
        katman: katman,
        ip: ip,
        mac: mac,
        bolge: bolge,
        not: not,
        durum: durum
    };

    envanterListesi.push(yeniCihaz);
    envanteriCerezeKaydet();
    envanteriListele();

    document.getElementById("cihazFormu").reset();
    window.alert(ad + " envantere başarıyla eklendi.");
}

function durumDegistir(indeks) {
    if (envanterListesi[indeks].durum === "Aktif") {
        envanterListesi[indeks].durum = "Pasif";
    } else {
        envanterListesi[indeks].durum = "Aktif";
    }
    envanteriCerezeKaydet();
    envanteriListele();
}

function cihazSil(indeks) {
    var silinecekAd = envanterListesi[indeks].ad;
    var onay = window.confirm(silinecekAd + " cihazını envanterden silmek istediğinize emin misiniz?");
    if (onay) {
        envanterListesi.splice(indeks, 1);
        envanteriCerezeKaydet();
        envanteriListele();
    }
}

function varsayilanaDon() {
    var onay = window.confirm("Mevcut liste sıfırlanıp örnek ağ cihazları tekrar yüklensin mi?");
    if (onay) {
        envanterListesi = JSON.parse(JSON.stringify(ornekCihazlar));
        envanteriCerezeKaydet();
        envanteriListele();
    }
}

function cihazGorseliGetir(tur) {
    if (tur === "Router" || tur === "Gateway") {
        return "images/router.jpg";
    } else if (tur === "Firewall") {
        return "images/firewall.jpg";
    } else if (tur === "Access Point") {
        return "images/ap.jpg";
    } else {
        return "images/switch.jpg";
    }
}