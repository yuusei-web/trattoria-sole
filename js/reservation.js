/**
 * Trattoria SOLE (トラットリア ソーレ) - 予約機能スクリプト (reservation.js)
 * フォームの入力バリデーション、確認モーダル、デモ送信完了ダイアログを制御します。
 */

document.addEventListener('DOMContentLoaded', () => {
  const reservationForm = document.getElementById('reservationForm');
  if (!reservationForm) return;

  // 日付選択の最小値を「本日」に設定（過去の日付を選べないようにする）
  const dateInput = document.getElementById('reserveDate');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  // モーダル要素の取得
  const confirmModal = document.getElementById('confirmModal');
  const completeModal = document.getElementById('completeModal');
  const btnCloseConfirm = document.getElementById('btnCloseConfirm');
  const btnFinalSubmit = document.getElementById('btnFinalSubmit');
  const btnCloseComplete = document.getElementById('btnCloseComplete');

  // 入力フィールドの参照
  const fields = {
    date: document.getElementById('reserveDate'),
    time: document.getElementById('reserveTime'),
    guests: document.getElementById('reserveGuests'),
    name: document.getElementById('reserveName'),
    tel: document.getElementById('reserveTel'),
    email: document.getElementById('reserveEmail'),
    course: document.getElementById('reserveCourse'),
    notes: document.getElementById('reserveNotes')
  };

  /**
   * エラー表示の切り替え関数
   * @param {HTMLElement} inputElem - 対象の入力欄
   * @param {string} errorId - エラーメッセージ表示用の要素ID
   * @param {string|null} message - エラー文言（nullの場合はエラー解除）
   */
  function setError(inputElem, errorId, message) {
    const errorElem = document.getElementById(errorId);
    if (message) {
      inputElem.classList.add('has-error');
      if (errorElem) {
        errorElem.textContent = message;
        errorElem.classList.add('visible');
      }
    } else {
      inputElem.classList.remove('has-error');
      if (errorElem) {
        errorElem.textContent = '';
        errorElem.classList.remove('visible');
      }
    }
  }

  /**
   * 電話番号の形式チェック (日本の一般的な電話番号形式: ハイフン有無両対応)
   */
  function isValidTel(tel) {
    const telRegex = /^(0\d{1,4}-?\d{1,4}-?\d{3,4})$/;
    return telRegex.test(tel.trim());
  }

  /**
   * メールアドレスの形式チェック
   */
  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  }

  /**
   * 全体の入力チェック（バリデーション）
   * @returns {boolean} すべて正常ならtrue
   */
  function validateAll() {
    let isValid = true;

    // 1. 希望日のチェック
    if (!fields.date.value) {
      setError(fields.date, 'dateError', 'ご希望日を選択してください。');
      isValid = false;
    } else {
      setError(fields.date, 'dateError', null);
    }

    // 2. 希望時間のチェック
    if (!fields.time.value) {
      setError(fields.time, 'timeError', 'ご希望時間を選択してください。');
      isValid = false;
    } else {
      setError(fields.time, 'timeError', null);
    }

    // 3. 人数のチェック
    if (!fields.guests.value) {
      setError(fields.guests, 'guestsError', '人数を選択してください。');
      isValid = false;
    } else {
      setError(fields.guests, 'guestsError', null);
    }

    // 4. お名前のチェック
    if (!fields.name.value.trim()) {
      setError(fields.name, 'nameError', 'お名前を入力してください。');
      isValid = false;
    } else {
      setError(fields.name, 'nameError', null);
    }

    // 5. お電話番号のチェック
    if (!fields.tel.value.trim()) {
      setError(fields.tel, 'telError', 'お電話番号を入力してください。');
      isValid = false;
    } else if (!isValidTel(fields.tel.value)) {
      setError(fields.tel, 'telError', '有効な電話番号を入力してください（例: 090-1234-5678）。');
      isValid = false;
    } else {
      setError(fields.tel, 'telError', null);
    }

    // 6. メールアドレスのチェック
    if (!fields.email.value.trim()) {
      setError(fields.email, 'emailError', 'メールアドレスを入力してください。');
      isValid = false;
    } else if (!isValidEmail(fields.email.value)) {
      setError(fields.email, 'emailError', '正しいメールアドレスの形式で入力してください（例: sole@example.com）。');
      isValid = false;
    } else {
      setError(fields.email, 'emailError', null);
    }

    // 7. コース選択のチェック
    if (!fields.course.value) {
      setError(fields.course, 'courseError', 'コースまたはアラカルトを選択してください。');
      isValid = false;
    } else {
      setError(fields.course, 'courseError', null);
    }

    return isValid;
  }

  // 入力中にエラーを即時解消するリスナーの登録
  Object.keys(fields).forEach(key => {
    const input = fields[key];
    if (input) {
      input.addEventListener('input', () => {
        const errorId = key + 'Error';
        const errorElem = document.getElementById(errorId);
        if (errorElem && errorElem.classList.contains('visible')) {
          // 入力があったらエラー表示を解除
          input.classList.remove('has-error');
          errorElem.classList.remove('visible');
        }
      });
    }
  });

  // フォーム送信ボタン（入力確認へ）のクリックイベント
  reservationForm.addEventListener('submit', (e) => {
    e.preventDefault(); // デフォルトのブラウザ送信を防止

    if (validateAll()) {
      // バリデーション成功：確認モーダルへ入力内容を反映して表示
      document.getElementById('confirmDate').textContent = fields.date.value;
      document.getElementById('confirmTime').textContent = fields.time.options[fields.time.selectedIndex].text;
      document.getElementById('confirmGuests').textContent = fields.guests.options[fields.guests.selectedIndex].text;
      document.getElementById('confirmName').textContent = fields.name.value;
      document.getElementById('confirmTel').textContent = fields.tel.value;
      document.getElementById('confirmEmail').textContent = fields.email.value;
      document.getElementById('confirmCourse').textContent = fields.course.options[fields.course.selectedIndex].text;
      document.getElementById('confirmNotes').textContent = fields.notes.value.trim() ? fields.notes.value : '特になし';

      confirmModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    } else {
      // エラー箇所の一番上まで滑らかにスクロール
      const firstError = document.querySelector('.form-control.has-error');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstError.focus();
      }
    }
  });

  // 確認モーダルで「修正する」ボタンが押された場合
  if (btnCloseConfirm) {
    btnCloseConfirm.addEventListener('click', () => {
      confirmModal.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  // 確認モーダルで「この内容で予約を送信する」ボタンが押された場合
  if (btnFinalSubmit) {
    btnFinalSubmit.addEventListener('click', () => {
      confirmModal.classList.remove('active');
      
      // 送信完了ダイアログを表示
      // ※指示書要件：「送信処理が未接続であることを明確にし、実際に予約が確定したと誤解させないでください」に基づき、
      // 完了モーダル内にわかりやすくデモ送信完了および確認案内を明記します。
      completeModal.classList.add('active');
      
      // フォームをリセット
      reservationForm.reset();
    });
  }

  // 完了モーダルの「閉じる」ボタンが押された場合
  if (btnCloseComplete) {
    btnCloseComplete.addEventListener('click', () => {
      completeModal.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  // モーダル外枠のクリックで閉じる処理
  window.addEventListener('click', (e) => {
    if (e.target === confirmModal) {
      confirmModal.classList.remove('active');
      document.body.style.overflow = '';
    }
    if (e.target === completeModal) {
      completeModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  });
});
