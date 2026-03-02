import React, { useEffect, useState } from "react";
import FormAutocomplete from "../atoms/FormComponents/FormAutocomplete";
import { Grid } from "@material-ui/core";
import FormTextField from "../atoms/FormComponents/FormTextField";
import { Button } from "@mui/material";

function EditAnnotation(props) {
  const { handleClose } = props;
  const [name, setName] = useState({});
  const [alias, setAlias] = useState("");
  const [writtenType, setWrittenType] = useState({});
  const [pageNumber, setPageNumber] = useState(0);
  const [pDFName, setPDFName] = useState(0);
  const [endPage, setEndPage] = useState(0);
  const [valueType, setValueType] = useState();
  const [testUnit, setTestUnit] = useState({});
  const [docName, setDocName] = useState({});
  const totalPages = sessionStorage.getItem("totalPages");
  const totalPDF = sessionStorage.getItem("totalPDF");
  const wriitenTypeList = [
    { id: "Printed", name: "Printed" },
    { id: "Hand Written", name: "Hand Written" },
  ];

  useEffect(() => {
    props.editableData && props.editableData.name
      ? setName({ name: props.editableData.name })
      : setName({});

    props.editableData && props.editableData.alias
      ? setAlias(props.editableData.alias)
      : setAlias({});

    props.editableData && props.editableData.Keyword
      ? setWrittenType({ name: props.editableData.Keyword })
      : setWrittenType({});

    props.editableData &&
      props.editableData.page &&
      props.entityName !== "document" &&
      setPageNumber(props.editableData.page);

    props.editableData && props.editableData.pdf
      ? setPDFName(props.editableData.pdf)
      : setPDFName(0);

    props.entityName === "document" &&
      props.editableData &&
      props.editableData.page &&
      setPageNumber(props.editableData.page.split("-")[0]);

    props.entityName === "document" &&
      props.editableData &&
      props.editableData.page &&
      setEndPage(props.editableData.page.split("-")[1]);

    props.entityName === "clinicalAttribute" &&
    props.editableData &&
    props.editableData.value
      ? setValueType(props.editableData.value)
      : setValueType("");
    props.entityName === "clinicalAttribute" &&
    props.editableData &&
    props.editableData.unit
      ? setTestUnit({ name: props.editableData.unit })
      : setTestUnit({});
    props.entityName === "clinicalAttribute" &&
    props.editableData &&
    props.editableData.docName
      ? setDocName({ name: props.editableData.docName })
      : setDocName({});
  }, [props.editableData]);

  function handleButtonClick() {
    pageNumber !== "" &&
    pDFName !== "" &&
    endPage !== "" &&
    parseInt(pDFName) <= totalPDF &&
    parseInt(pageNumber) <= totalPages
      ? handleUpdate()
      : parseInt(pDFName) >= totalPDF || parseInt(pageNumber) >= totalPages
      ? alert(
          "Enter page/pdf number within limit of total no of pages/total no of PDFs"
        )
      : alert("Page/PDF number is mandatory ");
  }
  const handleUpdate = () => {
    if (name?.name === undefined) {
      alert(`Select name for ${props.entityName}`);
      return;
    }
    const data =
      props.entityName === "document"
        ? {
            name: name !== null ? name.name : "",
            Keyword: writtenType !== null ? writtenType.name : "",
            page: `${pageNumber}- ${endPage}`,
            pdf: pDFName,
          }
        : props.entityName === "clinicalAttribute"
        ? {
            name: name?.name !== undefined ? name.name : "",
            alias: typeof alias !== "object" ? alias : "",
            Keyword: writtenType.name !== undefined ? writtenType.name : "",
            page: pageNumber,
            pdf: pDFName,
            value: valueType,
            unit: testUnit !== null ? testUnit.name : "",
            docName: docName !== null ? docName.name : "",
          }
        : {
            name: name?.name !== undefined ? name.name : "",
            alias: typeof alias !== "object" ? alias : "",
            Keyword: writtenType.name !== undefined ? writtenType.name : "",
            page: pageNumber,
            pdf: pDFName,
          };
    handleClose(data);
  };

  return (
    <Grid style={{ width: "500px" }}>
      <p>
        <b>Edit {props.entityName} </b>
      </p>
      <Grid
        style={{
          paddingLeft: 15,
          paddingRight: 15,
          display: "flex",
          flexDirection: "column",
          flexWrap: "wrap",
        }}
      >
        {props.entityName !== "document" && (
          <>
            <Grid>
              <b>Name</b>
              <FormAutocomplete
                manualOption={true}
                id={props.entityName}
                placeholder={`Edit ${props.entityName} name`}
                optionList={props.optionList}
                selectedValue={name}
                setSelectedData={setName}
                displayValue={"name"}
                selectInsurer={"vitraya"}
              />
            </Grid>
            <Grid>
              <b>Alias</b>
              <FormAutocomplete
                module={
                  props.module ||
                  (props.entityName === "diagnosis"
                    ? "diagnoses"
                    : props.entityName === "procedure"
                    ? "procedures"
                    : props.entityName)
                }
                id={`${
                  props.entityName === "clinicalAttribute"
                    ? "clinical_attribute"
                    : props.entityName
                }_alias`}
                placeholder={`Edit ${props.entityName} alias`}
                type="alias"
                selectedValue={alias}
                setSelectedData={setAlias}
                name={name && name?.name}
              />
            </Grid>
          </>
        )}
        {props.entityName === "document" && (
          <Grid>
            <b>Name</b>
            <FormAutocomplete
              module="document"
              id="document"
              placeholder="Choose Document"
              setSelectedData={setName}
              displayValue={{ option1: "name" }}
              selectInsurer={"vitraya"}
              selectedValue={name}
            />
          </Grid>
        )}

        <Grid>
          <b>Keyword Type:</b>
          <FormAutocomplete
            manualOption={true}
            placeholder={"Choose Keyword Type"}
            optionList={wriitenTypeList}
            setSelectedData={setWrittenType}
            displayValue={"name"}
            selectInsurer={"vitraya"}
            selectedValue={writtenType}
          />
        </Grid>
        <Grid>
          <b>Page Number </b>
          <FormTextField
            inputValue={pageNumber}
            setInputValue={setPageNumber}
            types="number"
          />
          {parseInt(pageNumber) > totalPages && (
            <p style={{ color: "red" }}>
              {" "}
              Entered page number is more than the total no of pages
            </p>
          )}
        </Grid>
        {props.entityName === "document" && (
          <Grid>
            <b>End Page Number </b>
            <FormTextField
              inputValue={endPage}
              setInputValue={setEndPage}
              types="number"
            />
            {parseInt(endPage) > totalPages && (
              <p style={{ color: "red" }}>
                {" "}
                Entered end page number is more than the total no of pages
              </p>
            )}
          </Grid>
        )}
        <Grid>
          <b>PDF Number </b>
          <FormTextField
            inputValue={pDFName}
            setInputValue={setPDFName}
            types="number"
          />
          {parseInt(pDFName) > totalPDF && (
            <p style={{ color: "red" }}>
              {" "}
              Entered pdf number is more than the total no of pdf
            </p>
          )}
        </Grid>
        {props.entityName === "clinicalAttribute" && (
          <>
            <Grid>
              <b>Value Type</b>
              <FormTextField
                inputValue={valueType}
                setInputValue={setValueType}
              />
            </Grid>
            <Grid>
              <b>Test Unit</b>
              <FormAutocomplete
                id="testUnit"
                displayValue="name"
                placeholder="Choose Test Unit"
                module={"clinicalUnit"}
                selectInsurer={"vitraya"}
                selectedValue={testUnit}
                setSelectedData={setTestUnit}
              />
            </Grid>
            <Grid>
              <b>Dcument Name</b>
              <FormAutocomplete
                module="document"
                id="document"
                placeholder="Choose Document"
                setSelectedData={setDocName}
                displayValue={{ option1: "name" }}
                selectInsurer={"vitraya"}
                selectedValue={docName}
              />
            </Grid>
          </>
        )}
      </Grid>
      <Grid>
        <Button
          variant="contained"
          onClick={handleButtonClick}
          style={{ marginTop: 15 }}
        >
          Update Changes
        </Button>
      </Grid>
    </Grid>
  );
}

export default EditAnnotation;
