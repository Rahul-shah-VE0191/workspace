import React, { useState, useEffect } from "react";
import { Paper } from "@material-ui/core";
import { getClaimID, getFileName } from "../../../utils/helper";
import {
  CacheDispatchContext,
  CacheStateContext,
} from "../../../context/cache-context";

// const useConstructor = (callBack = () => {}) => {
//   const [hasBeenCalled, setHasBeenCalled] = useState(false);
//   if (hasBeenCalled) return;
//   callBack();
//   setHasBeenCalled(true);
// };
export default function PDFViewer(props) {
  const { currentPage, src, claimId, stopHighlight } = props;
  const cacheDispatch = React.useContext(CacheDispatchContext);
  const { x, y, width, height, imgWidth, imgHeight, displayHighlight } =
    props.infImageCoords;
  const viewerRef = React.createRef();
  const [hasLoaded, setHasLoaded] = useState(false);
  const [pdfLoaded, setPdfLoaded] = React.useState(false);
  const [pager, setPager] = React.useState();
  const [documentUrl, setDocumentUrl] = React.useState("");

  useEffect(() => {
    const backend = new props.backend();
    const element = viewerRef.current;
    const sameDocument = props.src === documentUrl;
    sameDocument ? setPager("samePage") : setPager("otherPage");
    //sameDocument === false && setPdfLoaded(false);
    if (hasLoaded === false || sameDocument === false) {
      setDocumentUrl(props.src);
      generateDocumentName(claimId, props.src);
      setHasLoaded(true);
      loadPdf(backend, element)
        .then(() => {
          setPdfLoaded(true);
        })
        .catch((error) => console.log("errror", error));
    }
  }, [viewerRef]);

  useEffect(() => {
    setTimeout(
      () => {
        if (
          viewerRef &&
          viewerRef.current &&
          viewerRef.current != null &&
          viewerRef.current.firstChild &&
          viewerRef.current.firstChild.contentWindow &&
          viewerRef.current.firstChild.contentWindow.PDFViewerApplication &&
          viewerRef.current.firstChild.contentWindow.PDFViewerApplication
            .pdfViewer &&
          viewerRef.current.firstChild.contentWindow.PDFViewerApplication
            .pdfViewer._pages
        ) {
          viewerRef.current.firstChild.contentWindow.PDFViewerApplication.pdfViewer.currentPageNumber =
            currentPage;

          let l = 0;
          const loadPage = () => {
            l++;
            let pageRef =
              viewerRef?.current?.firstChild?.contentWindow
                ?.PDFViewerApplication?.pdfViewer?._pages[currentPage - 1];
            let page = stopHighlight === false ? pageRef : undefined;

            // viewerRef &&
            // viewerRef.current &&
            // viewerRef.current.firstChild &&
            // viewerRef.current.firstChild &&
            // viewerRef.current.firstChild.contentWindow &&
            // viewerRef.current.firstChild.contentWindow.PDFViewerApplication &&
            // viewerRef.current.firstChild.contentWindow.PDFViewerApplication
            //   .pdfViewer &&
            // viewerRef.current.firstChild.contentWindow.PDFViewerApplication
            //   .pdfViewer._pages &&
            // viewerRef.current.firstChild.contentWindow.PDFViewerApplication
            //   .pdfViewer._pages[currentPage - 1];

            if (
              page === undefined &&
              l <= 2 &&
              viewerRef.current.firstChild.contentWindow.document.getElementById(
                "errorWrapper"
              ).hidden === "true"
            ) {
              setTimeout(() => {
                loadPage();
              }, 100);
            } else {
              //console.log(pager)

              return addAnnotation(page);
            }
          };
          loadPage();
        }
      },
      pager !== "samePage" ? 1500 : 500
    );
  });
  const generateDocumentName = (claimId, url) => {
    const id = getClaimID(claimId);
    if (!id) return null;

    const fileName = getFileName(url, id);
    if (!fileName) return null;

    cacheDispatch({
      type: "SET_SELECTED_DOCUMENT_NAME",
      payload: fileName,
    });
  };

  const addAnnotation = (page) => {
    if (
      page !== undefined &&
      page !== null &&
      page.canvas &&
      page.canvas.parentElement
    ) {
      //Highlighting the div inside the pdf

      let pageElement = page.canvas.parentElement;
      let viewport = page.viewport;
      pageElement.childNodes[1] && pageElement.childNodes[1].remove();
      var el = document.createElement("div");
      el.id = `highlightDiv_${currentPage}`;

      let X = Math.abs((Number(x) * Number(viewport.width)) / Number(imgWidth));
      const Y = Math.abs(
        (Number(y) * Number(viewport.height)) / Number(imgHeight)
      );
      const viewportWidth = Number(viewport.width) - Number(X);

      displayHighlight &&
        el.setAttribute(
          "style",
          "position: absolute; border:4px;background-color: rgba(255, 255, 0, .4);" +
            "left:" +
            (Number(X) - 10) +
            "px; top:" +
            (Number(Y) - 10) +
            "px;" +
            "width:" +
            Math.abs(viewportWidth - 50) +
            "px; height:" +
            Math.abs(height + 15) +
            "px;"
        );

      pageElement.appendChild(el);

      //Scroll to Highlighted Content
      if (
        viewerRef &&
        viewerRef.current &&
        viewerRef.current.firstChild &&
        viewerRef.current.firstChild.contentWindow &&
        viewerRef.current.firstChild.contentWindow.document
      ) {
        let currentScrollTop =
          viewerRef.current.firstChild.contentWindow.document.getElementById(
            "viewerContainer"
          ).scrollTop;
        const scrollPosition =
          currentScrollTop + (Y - 300) <= currentScrollTop
            ? currentScrollTop
            : currentScrollTop + (Y - 300);
        viewerRef.current.firstChild.contentWindow.document.getElementById(
          "viewerContainer"
        ).scrollTop = scrollPosition;
      }
    } else {
      setTimeout(() => {
        addAnnotation(page);
      }, 200);
    }
  };

  const loadPdf = async (backend, element) => {
    await backend.init(src, element);
  };

  return (
    <React.Fragment>
      <Paper elevation={0} variant="outlined" square>
        <div
          ref={viewerRef}
          id="viewer"
          style={{ width: "100%", height: `${props.height}` }}
        ></div>
        <div className="annotationLayer" id="annotationLayer"></div>
      </Paper>
    </React.Fragment>
  );
}
