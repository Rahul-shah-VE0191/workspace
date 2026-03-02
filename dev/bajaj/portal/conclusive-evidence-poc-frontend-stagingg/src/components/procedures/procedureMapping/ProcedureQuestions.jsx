import React, { useState, useEffect } from "react";
import { Button, Grid } from "@material-ui/core";
import { Typography } from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import FormAutocomplete from "../../atoms/FormComponents/FormAutocomplete";
import FormMultiSelect from "../../atoms/FormComponents/FormMultiSelect";
import FormTextField from "../../atoms/FormComponents/FormTextArea";
import useApiFetch from "../../../hooks/useApiFetch";
import AddIcon from "@mui/icons-material/Add";
import FormDialog from "../../atoms/FormComponents/FormDialog";
import ListReorder from "../../atoms/CustomComponents/ListReorder";
import { CacheDispatchContext } from "../../../context/cache-context";
import { useHistory } from "react-router-dom";
import AccordionPanel from "../../atoms/FormComponents/AccordionPanel";
import RepeatOneIcon from "@mui/icons-material/RepeatOne";
import CircularStatic from "../../atoms/CustomComponents/CircularStatic";

export default function ProcedureQuestions(props) {
  const {
    selectInsurer,
    enableOverride,
    overrideData,
    override,
    data,
    getProcedureId,
    getType,
  } = props;
  const cacheDispatch = React.useContext(CacheDispatchContext);
  const apiFetch = useApiFetch();
  const [editData, setEditData] = useState([]);
  const [procedure, setProcedure] = useState({});
  const procedureCodes = [];
  const [questionValue, setQuestionValue] = useState("");
  const [selectedQType, setSelectedQType] = useState({});
  const [selectedEnity, setSelectedEnity] = useState({});
  const [showPossibleAnswer, setShowPossibleAnswer] = useState(false);
  const [answerOptionData, setAnswerOptionData] = useState([]);
  const [procedureData, setProcedureData] = useState([]);
  const [diagonsisData, setDiagonsisData] = useState([]);
  const [documentData, setDocumentData] = useState([]);
  const [clinicalAttributeData, setClinicalAttributeData] = useState([]);
  const [evidenceData, setEvidenceData] = useState([]);
  const [drugData, setDrugData] = useState([]);
  const [tissueData, setTissueData] = useState([]);
  const [possibleAnswerData, setPossibleAnswerData] = useState({});
  const [resetList, setResetList] = React.useState([]);
  const [aliasAddEditList, setAliasAddEditList] = React.useState([
    { alias: "", id: "0" },
  ]);
  const [preview, setPreview] = useState(false);
  const [prevCount, setPrevCount] = useState(0);
  const [focusFieldId, setFocusFieldId] = React.useState(false);
  const [isEnableAdd, setIsEnableAdd] = React.useState(false);
  const [addOccrancesData, setAddOccrancesData] = useState([]);
  const [resetFilter, setResetFilter] = useState(false);
  const [editStatus, setEditStatus] = useState(false);
  const [editId, setEditId] = useState("");
  const [loading, setLoading] = useState(false);

  const history = useHistory();
  const questionTypeData = [
    { displayText: "Single Select", id: "single" },
    { displayText: "Multiple Select", id: "multi" },
    { displayText: "Boolean", id: "radio" },
    { displayText: "Numerical Value", id: "numerics" },
  ];
  const entityNameList = [
    { id: "procedures", displayText: "Procedures" },
    { id: "diagnosis", displayText: "Diagnosis" },
    { id: "document", displayText: "Document" },
    { id: "evidence", displayText: "Evidence" },
    { id: "Clinical Attribute", displayText: "Clinical Attribute" },
    { id: "drug", displayText: "Drug" },
    { id: "tissue", displayText: "Tissue" },
    { id: "other", displayText: "Other" },
  ];

  useEffect(() => {
    if (props.override === true) {
      overrideData &&
        overrideData.length > 0 &&
        overrideData.map((data) => {
          data.procedure &&
            data.procedure.length > 0 &&
            setProcedure(data.procedure);
          data.questionType !== undefined &&
            setSelectedQType(data.questionType);
          data.possibleAnswer !== undefined &&
            setAliasAddEditList(data.possibleAnswer);
          data.question !== "" && setQuestionValue(data.question);
          data.entityName !== "" && setSelectedEnity(data.entityName);
        });
    }
  }, [overrideData]);

  useEffect(() => {
    setLoading(true);
    setEditData([data]);
    setLoading(false);
  }, [data]);

  useEffect(() => {
    setLoading(true);
    const aliasList = [];
    editData[0] &&
      editData[0].procedure &&
      setProcedure([editData[0].procedure]);
    editData[0] &&
      editData[0].question !== "" &&
      setQuestionValue(editData[0].question);
    editData[0] &&
      editData[0].answer !== undefined &&
      editData[0].answer.map((item, i) => {
        aliasList.push({ alias: item, id: i });
      });
    editData[0] &&
      editData[0].questionType !== "" &&
      setSelectedQType({
        displayText: editData[0].questionType,
        id: editData[0].questionType,
      });
    editData[0] &&
      editData[0].entityType !== "" &&
      setSelectedEnity({
        displayText: editData[0].entityType,
        id: editData[0].entityType,
      });
    aliasList.length > 0 && setAliasAddEditList(aliasList);
    setLoading(false);
  }, [editData]);

  useEffect(() => {
    setLoading(true);
    Object.keys(procedure).includes("procedures") === true &&
      procedure &&
      procedure["procedures"] &&
      procedure["procedures"].length > 0 &&
      procedure.procedures.map((code) => {
        procedureCodes.push(code.procedure_code);
      });
    getType === "notEditProcedure" &&
      procedure &&
      procedure[0] &&
      Object.keys(procedure[0]).length !== 0 &&
      procedureCodes.push(procedure[0].procedure_code);

    Object.keys(procedure).includes("procedures") === false &&
      procedure &&
      procedure[0] &&
      Object.keys(procedure[0]).length !== 0 &&
      procedureCodes.push(procedure[0].procedure_code);

    procedureCodes.length > 0 &&
      apiFetch(
        `/rules/search?org=${selectInsurer}`,
        { procedureCode: procedureCodes },
        "JSON"
      )
        .then((data) => {
          setAnswerOptionData(data);
        })
        .catch((e) => {
          console.error(e);
        });
    setLoading(false);
  }, [procedure]);

  useEffect(() => {
    const procedure = [];
    const diagnosis = [];
    const clinicalAttributes = [];
    const evidence = [];
    const document = [];
    const drug = [];
    const tissue = [];
    answerOptionData.length > 0 &&
      answerOptionData.map((items) => {
        Object.keys(items.procedures).length > 0 &&
          procedure.push(items.procedures.name);
        items.diagnosisList.length > 0 &&
          items.diagnosisList.map((item) => {
            diagnosis.push(item.name);
          });
        items.clinicalAttributes.length > 0 &&
          items.clinicalAttributes.map((item) => {
            clinicalAttributes.push(item.name);
          });
        items.evidence.length > 0 &&
          items.evidence.map((item) => {
            evidence.push(item.name);
          });
        items.document.length > 0 &&
          items.document.map((item) => {
            document.push(item.name);
          });
        items.drug.length > 0 &&
          items.drug.map((item) => {
            drug.push(item.name);
          });
        items.tissue.length > 0 &&
          items.tissue.map((item) => {
            tissue.push(item.name);
          });
      });
    setProcedureData([...new Set(procedure)]);
    setDiagonsisData([...new Set(diagnosis)]);
    setDocumentData([...new Set(document)]);
    setClinicalAttributeData([...new Set(clinicalAttributes)]);
    setEvidenceData([...new Set(evidence)]);
    setDrugData([...new Set(drug)]);
    setTissueData([...new Set(tissue)]);
  }, [answerOptionData]);

  useEffect(() => {
    possibleAnswerData &&
      possibleAnswerData["selectedData"] &&
      possibleAnswerData["selectedData"].length > 0 &&
      generateData();
  }, [possibleAnswerData]);

  useEffect(() => {
    const enable = aliasAddEditList.some(
      (item) => item && item.alias && item.alias.length <= 0
    );
    setIsEnableAdd(!enable);
  }, [aliasAddEditList]);

  useEffect(() => {
    enableOverride === true && handleOverride();
  }, [enableOverride]);

  useEffect(() => {
    preview === true && handleOccurance();
  }, [preview, prevCount]);

  const handleProcedureSelect = (items) => {
    setProcedure({ ...procedure, ...items });
  };
  const handleEditClick = (id) => {
    setLoading(true);
    const data = addOccrancesData[id];
    //setProcedure(data.procedureCode)
    setQuestionValue(data.question);
    setSelectedQType(data.questionType);
    setAliasAddEditList(data.possibleAnswer);
    setSelectedEnity(data.entityName);
    setEditStatus(true);
    setEditId(id);
    setLoading(false);
  };
  const HandleOccrance = () => {
    setPreview(true);
    setPrevCount(prevCount + 1);
  };
  const handleSelectedPossibleAnswer = (items) => {
    setPossibleAnswerData(items);
  };
  const generateData = () => {
    const Data = [];
    const ids = aliasAddEditList.length + 1;
    possibleAnswerData["selectedData"].map((item, index) => {
      aliasAddEditList.length === 1 && aliasAddEditList[0].alias === ""
        ? Data.push({ alias: item, id: index })
        : setAliasAddEditList((aliasAddEditList) => [
            ...aliasAddEditList,
            { alias: item, id: ids + index },
          ]);
    });
    Data.length !== 0 && setAliasAddEditList(Data);
    setResetList(possibleAnswerData["selectedData"]);
  };
  const handleDiagonsisDynamicAliasAdd = (targetId) => {
    const addNewAlias = { alias: "", id: `${targetId}` };
    const items = aliasAddEditList;
    items.splice(targetId, 0, addNewAlias);
    const result = items.map((item, index) => ({ ...item, id: index }));

    setFocusFieldId(`alias_${targetId}`);
    setTimeout(() => {
      document.getElementById(`alias_${targetId}`) &&
        document.getElementById(`alias_${targetId}`).focus();
    }, 500);
    setAliasAddEditList(result);
  };
  const handleDiagonsisDeleteAlias = (id) => {
    const removeAlias = aliasAddEditList.filter((alist) => alist.id !== id);
    setAliasAddEditList(removeAlias);
  };
  const handleDiagonsisAddAlias = (value, id) => {
    const addEditAlias = { alias: value, id: `${id}` };
    const list = aliasAddEditList.map((alist, i) =>
      alist.id === id ? { ...alist, ...addEditAlias } : alist
    );
    setAliasAddEditList(list);
  };
  function handleOccurance() {
    const questionData = {
      procedureCode: procedure.procedures,
      question: questionValue,
      questionType: selectedQType.displayText,
      possibleAnswer: aliasAddEditList,
      entityName: selectedEnity.id,
    };
    setAddOccrancesData([...addOccrancesData, questionData]);
    setResetFilter(true);
    setQuestionValue("");
    setSelectedEnity({});
    setSelectedQType({});
    setAliasAddEditList([{ alias: "", id: "0" }]);
  }
  function handleOverride() {
    const overrideList = [];
    const overrideData =
      getProcedureId === null
        ? {
            procedure: procedure.procedures,
            question: questionValue,
            questionType: selectedQType,
            possibleAnswer: aliasAddEditList,
            entityName: selectedEnity,
          }
        : {
            procedure: procedure,
            question: questionValue,
            questionType: selectedQType,
            possibleAnswer: aliasAddEditList,
            entityName: selectedEnity,
          };
    overrideList.push(overrideData);
    cacheDispatch({
      type: "SET_PROCEDURE_QUESTION_OVERRIDE",
      payload: overrideList,
    });
  }

  const handleEditQuestion = () => {
    setLoading(true);
    const procedureList = [];
    const answer = [];
    procedure.procedures &&
      procedure.procedures.map((item) => {
        item.id !== procedure[0].id && procedureList.push(item.id);
      });
    aliasAddEditList.map((item) => {
      answer.push(item.alias);
    });

    const EditData = JSON.stringify({
      fk_procedure: procedure[0]["id"],
      question: questionValue,
      questionType: selectedQType.displayText,
      answer: answer,
      entityType: selectedEnity.id,
    });
    //Object.keys(procedure).includes('procedures') === false &&
    apiFetch(`/ppq/${getProcedureId}?org=${selectInsurer}`, {
      method: "PUT",
      data: EditData,
    })
      .then(() => {
        alert(
          `Procedure protocol question is updated for this procedure ${procedure[0]["name"]}`
        );
        setLoading(false);
        history.push({
          pathname: "/procedureQuestions",
          state: {
            headerText: {
              avatarText: "PP",
              title: "Procedure Protocols",
              url: "/rules",
              id: "rules",
              displayText: "Procedure Protocols",
            },
          },
        });
      })
      .catch((err) => alert(err));

    for (let i = 0; i < procedureList.length; i++) {
      apiFetch(
        `/ppq?org=${selectInsurer}`,
        {
          fk_procedure: procedureList[i],
          question: questionValue,
          questionType: selectedQType.displayText,
          answer: answer,
          entityType: selectedEnity.id,
        },
        "JSON"
      )
        .then((response) => {
          i === procedure.procedures.length - 1 &&
            alert(
              `Procedure protocol question created for the mentioned procedure(s) in ${selectInsurer}`
            );
        })
        .catch((err) => {
          i === procedure.procedures.length - 1 &&
            alert(`Procedure protocol has not created for these procedures.`);
        });
    }
    Object.keys(procedure).includes("procedures") === true &&
      history.push({
        pathname: "/procedureQuestions",
        state: {
          headerText: {
            avatarText: "PQ",
            title: "Procedure Protocols Questions",
            url: "/procedureQuestions",
            id: "procedureQuestions",
            displayText: "Procedure Questions",
          },
        },
      });
  };
  const handleSubmitQuestion = () => {
    setLoading(true);
    const procedureId = [];
    const answer = [];

    procedure.procedures &&
      procedure.procedures.map((item) => {
        procedureId.push(item.id);
      });
    aliasAddEditList.map((item) => {
      answer.push(item.alias);
    });
    addOccrancesData.length > 0 &&
      addOccrancesData.map((item, i) => {
        const occaranceAnswer = [];
        item.possibleAnswer.map((item, index) => {
          occaranceAnswer.push(item.alias);
        });
        item.procedureCode.map((proc) =>
          apiFetch(
            `/ppq?org=${selectInsurer}`,
            {
              fk_procedure: proc.id,
              question: item.question,
              questionType: item.questionType,
              answer: occaranceAnswer,
              entityType: item.entityName,
            },
            "JSON"
          )
            .then((response) => {
              i == addOccrancesData.length - 1 &&
                alert(
                  `Procedure protocol question created for the mentioned procedure(s) in ${selectInsurer}`
                );
            })
            .catch((err) => {
              //alert( `Procedure protocol has not created for this ${proc.name}.`)
            })
        );
      });
    procedure.procedures &&
      procedure.procedures.map((proc, i) => {
        apiFetch(
          `/ppq?org=${selectInsurer}`,
          {
            fk_procedure: proc.id,
            question: questionValue,
            questionType: selectedQType.displayText,
            answer: answer,
            entityType: selectedEnity.id,
          },
          "JSON"
        )
          .then((response) => {
            i === procedure.procedures.length - 1 &&
              alert(
                `Procedure protocol question created for the mentioned procedure(s) in ${selectInsurer}`
              );
          })
          .catch((err) => {
            i === procedure.procedures.length - 1 &&
              alert(
                `Procedure protocol has not created for this ${proc.name}.`
              );
          });
      });
    procedure &&
      procedure[0] &&
      apiFetch(
        `/ppq?org=${selectInsurer}`,
        {
          fk_procedure: procedure[0].id,
          question: questionValue,
          questionType: selectedQType.displayText,
          answer: answer,
          entityType: selectedEnity.id,
        },
        "JSON"
      )
        .then((response) => {
          alert(
            `Procedure protocol question overrided for the ${procedure[0].name} in ${selectInsurer}`
          );
        })
        .catch((err) => {
          alert("Procedure protocol has not created for this procedure.");
        });

    setLoading(false);
    history.push({
      pathname: "/procedureQuestions",
      state: {
        headerText: {
          avatarText: "PQ",
          title: "Procedure Protocols Questions",
          url: "/procedureQuestions",
          id: "procedureQuestions",
          displayText: "Procedure Questions",
        },
      },
    });
  };
  const handleUpdateQuestion = () => {
    setLoading(true);
    const newArr = [...addOccrancesData];
    const updateData = {
      possibleAnswer: aliasAddEditList,
      procedureCode: Object.keys(procedure).includes("procedures")
        ? procedure.procedures
        : procedure,
      questionType: selectedQType,
      question: questionValue,
      entityName: selectedEnity,
    };
    newArr[editId] = updateData;
    setAddOccrancesData(newArr);
    setResetFilter(true);
    setQuestionValue("");
    setSelectedQType({});
    setSelectedEnity({});
    setAliasAddEditList([{ alias: "", id: "0" }]);
    setEditStatus(false);
    setLoading(false);
  };

  return (
    <>
      <Grid container direction="column" spacing="2">
        <Grid
          container
          style={{ display: "flex", justifyContent: "space-between" }}
        >
          <Grid item xs={6} style={{ padding: 15, marginLeft: 26 }}>
            <Grid item>
              <Typography variant="body1" style={{ marginBottom: 9 }}>
                Procedure:
              </Typography>
              <FormMultiSelect
                id="procedures"
                handleSelect={handleProcedureSelect}
                displayValue={{
                  option1: "procedure_code",
                  option2: "name",
                }}
                placeholder="Choose Procedures"
                selectionLimit={10}
                module={"procedures"}
                size={"small"}
                selectedData={procedure}
                setSelectedData={setProcedure}
                selectInsurer={selectInsurer}
                returnValue={"ALL"}
                disabled={getType === "notEditProcedure" ? true : false}
                selectedValue={
                  (editData && editData.length > 0) ||
                  (overrideData && overrideData.length > 0)
                    ? procedure
                    : {}
                }
              />
            </Grid>
            <Grid item style={{ marginTop: 19 }}>
              <Typography variant="body1">Enter Question:</Typography>
              <FormTextField
                placeholder={"Write question"}
                inputValue={questionValue}
                setInputValue={setQuestionValue}
                row={3}
                disabled={getType === "onlyEditProcedure" ? true : false}
              />
            </Grid>
            <Grid item style={{ marginTop: 19 }}>
              <Typography variant="body1">Select Entity Type:</Typography>
              <FormAutocomplete
                id="entityName"
                module={"questions"}
                optionData={entityNameList}
                displayValue={"displayText"}
                selectedData={selectedEnity}
                setSelectedData={setSelectedEnity}
                placeholder="Select Entity Name"
                resetFilter={resetFilter}
                disabled={getType === "onlyEditProcedure" ? true : false}
                setResetFilter={setResetFilter}
                selectedValue={
                  (editData && editData.length > 0) ||
                  (overrideData && overrideData.length > 0)
                    ? selectedEnity
                    : {}
                }
              />
            </Grid>
            <Grid item style={{ marginTop: 19 }}>
              <Typography variant="body1">Select Question Type:</Typography>
              <FormAutocomplete
                id="questionType"
                module={"questions"}
                optionData={questionTypeData}
                displayValue={"displayText"}
                selectedData={selectedQType}
                setSelectedData={setSelectedQType}
                placeholder="select question type"
                resetFilter={resetFilter}
                disabled={getType === "onlyEditProcedure" ? true : false}
                setResetFilter={setResetFilter}
                selectedValue={
                  (editData && editData.length > 0) ||
                  (overrideData && overrideData.length > 0)
                    ? selectedQType
                    : {}
                }
              />
            </Grid>
            {selectedQType !== "" && (
              <Grid item style={{ marginTop: 25 }}>
                <Grid
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <Typography variant="body1">Possible Answer:</Typography>
                  {procedure && Object.keys(procedure).length !== 0 && (
                    <Grid
                      style={{ cursor: "pointer" }}
                      onClick={() =>
                        getType !== "onlyEditProcedure" &&
                        setShowPossibleAnswer(true)
                      }
                    >
                      <AddIcon />
                    </Grid>
                  )}
                </Grid>
                <Grid style={{ marginTop: 15, pddingLeft: 10 }}>
                  <ListReorder
                    aliasAddEditList={aliasAddEditList}
                    setAliasAddEditList={setAliasAddEditList}
                    resetList={resetList}
                    setResetList={setResetList}
                    listHeader={""}
                    focusFieldId={focusFieldId}
                    handleAddAlias={handleDiagonsisAddAlias}
                    isEnableAdd={isEnableAdd}
                    handleDynamicAliasAdd={handleDiagonsisDynamicAliasAdd}
                    handleDeleteAlias={handleDiagonsisDeleteAlias}
                    disabled={getType === "onlyEditProcedure" ? true : false}
                  />
                </Grid>
              </Grid>
            )}
          </Grid>
          {preview === true && (
            <Grid
              item
              direction="column"
              xs={5}
              style={{ padding: 25, marginLeft: 25 }}
            >
              {addOccrancesData !== undefined &&
                addOccrancesData.length > 0 &&
                addOccrancesData.map((item, index) => (
                  <AccordionPanel
                    type="questions"
                    id={index}
                    data={item}
                    handleEditClick={handleEditClick}
                  />
                ))}
            </Grid>
          )}
        </Grid>
        {getProcedureId === null && editStatus === false && (
          <Grid
            style={{
              display: "flex",
              justifyContent: "flex-start",
              marginLeft: 25,
            }}
          >
            <Button
              color="primary"
              variant="contained"
              startIcon={<RepeatOneIcon />}
              size="medium"
              style={{ marginTop: 15 }}
              onClick={HandleOccrance}
              type="submit"
              disabled={!questionValue ? true : false}
            >
              Add Another Question
            </Button>
          </Grid>
        )}

        <Grid
          style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: 10,
          }}
        >
          {editStatus === true && (
            <Button
              color="primary"
              variant="contained"
              size="medium"
              style={{ marginTop: 15 }}
              disabled={Object.keys(procedure).length === 0 ? true : false}
              onClick={handleUpdateQuestion}
            >
              Save Changes
            </Button>
          )}
          {getProcedureId === null && editStatus === false && (
            <Button
              color="primary"
              variant="contained"
              size="medium"
              style={{ marginTop: 15 }}
              disabled={Object.keys(procedure).length === 0 ? true : false}
              endIcon={<SaveIcon />}
              onClick={handleSubmitQuestion}
            >
              Save
            </Button>
          )}

          {getProcedureId !== null && editStatus === false && (
            <Button
              color="primary"
              variant="contained"
              size="medium"
              style={{ marginTop: 15 }}
              disabled={Object.keys(procedure).length === 0 ? true : false}
              endIcon={<SaveIcon />}
              onClick={
                override !== true ? handleEditQuestion : handleSubmitQuestion
              }
            >
              Save
            </Button>
          )}
        </Grid>
        <FormDialog
          openDialog={showPossibleAnswer}
          setOpenDialog={setShowPossibleAnswer}
          viewDataInComponent="possibleAnswer"
          diagonsisData={diagonsisData}
          documentData={documentData}
          procedureData={procedureData}
          drugData={drugData}
          tissueData={tissueData}
          clinicalAttributeData={clinicalAttributeData}
          evidenceData={evidenceData}
          buttonText={
            selectedEnity && selectedEnity.id ? ["Cancel", "Save"] : ["close"]
          }
          handleButtonClick={handleSelectedPossibleAnswer}
          handleClick={() => setShowPossibleAnswer(false)}
          entityName={selectedEnity && selectedEnity.id}
        />
      </Grid>
      {loading === true && <CircularStatic />}
    </>
  );
}
