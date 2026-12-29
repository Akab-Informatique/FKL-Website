// Where the forms are sent: a URL that accepts a multipart POST and answers 2xx.
// While empty, the site tells the visitor the request was NOT sent and shows the phone number.
// The receiving service must re-check fields, files and spam on its side.
window.FKL_CONFIG = {
  endpoints: {
    soumission: '',
    emploi: '',
  },
};
