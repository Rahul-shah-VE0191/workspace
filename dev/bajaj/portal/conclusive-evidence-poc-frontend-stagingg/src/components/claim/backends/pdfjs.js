export default class PDFJs {
  init = (source, element) => {
    const iFrameExists = document.getElementById('pdfViewerIframe');
    iFrameExists && iFrameExists.remove();
    const iframe = document.createElement('iframe');

    iframe.src = `${
      process.env.PUBLIC_URL
    }/pdfjs-2.7.570-dist/web/viewer.html?file=${encodeURIComponent(source)}`;
    iframe.width = '100%';
    iframe.height = '100%';
    iframe.frameBorder = 0;
    iframe.id = 'pdfViewerIframe';

    element.appendChild(iframe);
  };
}
