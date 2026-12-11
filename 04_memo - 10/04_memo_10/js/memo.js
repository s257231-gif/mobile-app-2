"use strict";
// ===== SweetAlert2 共通設定（音 と 背景画像）=====
const POPUP_SOUNDS = {
  error: "sound/error.mp3",
  question: "sound/question.mp3",
  success: "sound/success.mp3",
};

// ポップアップの種類(type)に合わせて音を鳴らす
function playSound(type) {
  const file = POPUP_SOUNDS[type];
  if (!file) return;
  const audio = new Audio(file);
  audio.play().catch(function () {
    // ブラウザが自動再生をブロックしたときは何もしない
  });
}

// Swal.fire の代わりに使う関数
function popup(options) {
  const base = {
    title: "Memo app",
    allowOutsideClick: false,
    // 画面全体の背景（暗い膜 + 画像）
    backdrop:
      'linear-gradient(rgba(217, 40, 40, 0.5), rgba(208, 32, 32, 0.5)), url("img/popup-bg.png") right / cover no-repeat , width: 24px,height: 24px',
    // ポップアップが開いた瞬間に音を鳴らす（SweetAlert2 v8 は onOpen）
    onOpen: function () {
      playSound(options.type);
    },
  };
  return Swal.fire(Object.assign(base, options));
}

window.addEventListener(
  "DOMContentLoaded",
  function () {
    if (typeof localStorage === "undefined") {
      popup({
        title: "Memo app",
        html: "このブラウザはLocal Storage機能が実装されていません。",
        type: "error",
        allowOutsideClick: false,
      });
      return;
    } else {
      viewStorage();
      saveLocalStorage();
      selectTable();
      delLocalStorage();
      allClearLocalStorage();
    }
  },
  false
);

function saveLocalStorage() {
  const save = document.getElementById("save");
  save.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      const key = document.getElementById("textKey").value;
      const value = document.getElementById("textMemo").value;

      if (key == "" || value == "") {
        popup({
          title: "Memo app",
          html: "Key、Memoはいずれも必須です。",
          type: "error",
          allowOutsideClick: false,
        });
        return;
      } else {
        let w_msg =
          "LocalStorageに\n「" +
          key +
          " " +
          value +
          "」\nを保存（save）しますか？";
        popup({
          title: "Memo app",
          html: w_msg,
          type: "question",
          showCancelButton: true,
        }).then(function (result) {
          if (result.value === true) {
            localStorage.setItem(key, value);
            viewStorage();
            let w_msg =
              "LocalStorageに" +
              key +
              " " +
              value +
              "を保存（ほぞん）しました。";
            popup({
              title: "Memo app",
              html: w_msg,
              type: "success",
              allowOutsideClick: false,
            });
            document.getElementById("textKey").value = "";
            document.getElementById("textMemo").value = "";
          }
        });
      }
    },
    false
  );
}

function delLocalStorage() {
  const del = document.getElementById("del");
  del.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      const chkbox1 = document.getElementsByName("chkbox1");
      const table1 = document.getElementById("table1");
      let w_cnt = 0;
      w_cnt = selectCheckBox("del");

      if (w_cnt >= 1) {
        let w_msg =
          "LocalStorageから選択されている" +
          w_cnt +
          "件を削除（delete）しますか？";
        popup({
          title: "Memo app",
          html: w_msg,
          type: "question",
          showCancelButton: true,
        }).then(function (result) {
          if (result.value === true) {
            for (let i = 0; i < chkbox1.length; i++) {
              if (chkbox1[i].checked) {
                localStorage.removeItem(
                  table1.rows[i + 1].cells[1].firstChild.data
                );
              }
            }
            viewStorage();
            let w_msg =
              "LocalStorageから" + w_cnt + "件を削除（delete）しました。";
            popup({
              title: "Memo app",
              html: w_msg,
              type: "success",
              allowOutsideClick: false,
            });
            document.getElementById("textKey").value = "";
            document.getElementById("textMemo").value = "";
          }
        });
      }
    },
    false
  );
}
const table1 = document.getElementById("table1");
table1.addEventListener("click", function (e) {
  if (e.target.classList.contains("trash") === true) {
    const tr = e.target.parentNode.parentNode;
    const key = tr.cells[1].firstChild.data;
    const value = tr.cells[2].firstChild.data;

    popup({
      title: "Memo app",
      html:
        "LocalStorageから<br>「" +
        key +
        " " +
        value +
        "」<br>を削除(delete)しますか？",
      type: "question",
      showCancelButton: true,
    }).then(function (result) {
      if (result.value === true) {
        localStorage.removeItem(key);
        viewStorage();
        popup({
          title: "Memo app",
          html:
            "LocalStorageから" + key + " " + value + "を削除(delete)しました！",
          type: "success",
          allowOutsideClick: false,
        });
        document.getElementById("textKey").value = "";
        document.getElementById("textMemo").value = "";
      }
    });
  }
});

function allClearLocalStorage() {
  const allClear = document.getElementById("allClear");
  allClear.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      let w_msg =
        "LocalStorageのデータをすべて削除（all clear）します。\nよろしいですか？";
      popup({
        title: "Memo app",
        html: w_msg,
        type: "question",
        showCancelButton: true,
      }).then(function (result) {
        if (result.value === true) {
          localStorage.clear();
          viewStorage();
          let w_msg = "LocalStorageのデータをすべて削除（all clear）しました。";
          popup({
            title: "Memo app",
            html: w_msg,
            type: "success",
            allowOutsideClick: false,
          });
          document.getElementById("textKey").value = "";
          document.getElementById("textMemo").value = "";
        }
      });
    },
    false
  );
}

function selectTable() {
  const select = document.getElementById("select");
  select.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      selectCheckBox("select");
    },
    false
  );
}

function selectCheckBox(mode) {
  let w_cnt = 0;
  const chkbox1 = document.getElementsByName("chkbox1");
  const table1 = document.getElementById("table1");
  let w_textKey = "";
  let w_textMemo = "";

  for (let i = 0; i < chkbox1.length; i++) {
    if (chkbox1[i].checked) {
      if (w_cnt === 0) {
        w_textKey = table1.rows[i + 1].cells[1].firstChild.data;
        w_textMemo = table1.rows[i + 1].cells[2].firstChild.data;
      }
      w_cnt++;
    }
  }

  document.getElementById("textKey").value = w_textKey;
  document.getElementById("textMemo").value = w_textMemo;

  if (mode === "select") {
    if (w_cnt === 1) {
      return w_cnt;
    } else {
      popup({
        title: "Memo app",
        html: "１つ選択（select）してください。",
        type: "error",
        allowOutsideClick: false,
      });
    }
  }

  if (mode === "del") {
    if (w_cnt >= 1) {
      return w_cnt;
    } else {
      popup({
        title: "Memo app",
        html: "１つ以上選択（select）してください。",
        type: "error",
        allowOutsideClick: false,
      });
    }
  }
}

function viewStorage() {
  const list = document.getElementById("list");
  while (list.rows[0]) list.deleteRow(0);
  for (let i = 0; i < localStorage.length; i++) {
    let w_key = localStorage.key(i);

    let tr = document.createElement("tr");
    let td1 = document.createElement("td");
    let td2 = document.createElement("td");
    let td3 = document.createElement("td");
    let td4 = document.createElement("td");

    list.appendChild(tr);
    tr.appendChild(td1);
    tr.appendChild(td2);
    tr.appendChild(td3);
    tr.appendChild(td4);

    td1.innerHTML = "<input name = 'chkbox1' type = 'checkbox'>";
    td2.innerHTML = w_key;
    td3.innerHTML = localStorage.getItem(w_key);
    td4.innerHTML = "<img src = 'img/trash_icon.png' class = 'trash'>";
  }
  $("#table1").tablesorter({
    sortList: [[1, 0]],
  });
  $("#table1").trigger("update");
}
