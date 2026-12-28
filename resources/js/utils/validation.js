// Khớp với quy tắc trong MemberAuthController (API vẫn là nơi kiểm tra cuối cùng).
export const PASSWORD_HINT = 'Trên 6 ký tự, có ít nhất 1 chữ số và 1 ký tự đặc biệt (ví dụ: @, #, !).';

function formatProps(pattern, message) {
  return {
    pattern,
    title: message,
    onInvalid: (e) => {
      const { valueMissing } = e.target.validity;
      e.target.setCustomValidity(valueMissing ? 'Vui lòng nhập thông tin này.' : message);
    },
    onInput: (e) => e.target.setCustomValidity(''),
  };
}

export const passwordProps = formatProps(
  '(?=.*[0-9])(?=.*[^\\p{L}\\p{N}\\s]).{7,}',
  `Mật khẩu chưa đúng định dạng: ${PASSWORD_HINT}`,
);

export const emailProps = formatProps(
  '[^\\s@]+@[^\\s@]+\\.[A-Za-z]{2,}',
  'Email chưa đúng định dạng (ví dụ: ten@gmail.com).',
);

export const phoneProps = formatProps(
  '(\\+?84|0)[35789][0-9]{8}',
  'Số điện thoại phải là số di động Việt Nam gồm 10 chữ số (ví dụ: 0912345678).',
);
