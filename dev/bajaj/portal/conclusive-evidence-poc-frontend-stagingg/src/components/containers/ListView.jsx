import React, { useEffect, Fragment, useState } from "react";
import useApiFetch from "../../hooks/useApiFetch";
import { useParams, useLocation } from "react-router-dom";

import {
  CacheStateContext,
  CacheDispatchContext,
} from "../../context/cache-context";
import {
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@material-ui/core";
import BackButton from "../atoms/FormComponents/BackButton";
import FormButton from "../atoms/FormComponents/FormButton";
import { useHistory } from "react-router-dom";
import Card from "@material-ui/core/Card";
import Chip from "@material-ui/core/Chip";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Style from "./style";
import OverlayLoader from "../atoms/CustomComponents/OverlayLoader";
import ClinicalUnitListView from "./clinicalUnit/ClinicalUnitListView";
import DynamicAccordionAdd from "../atoms/CustomComponents/DynamicAccordionAdd";
import ViewClinicalAttribute from "./ClinicalAttribute/ViewClinicalAttribute";
import ViewDocumentType from "./DocumentType/ViewDocumentType";
import ViewRules from "../procedures/procedureMapping/ViewRules";
import FormMenu from "../atoms/FormComponents/FormMenu";
import Loading from "../atoms/CustomComponents/Loading";
import FormDialog from "../atoms/FormComponents/FormDialog";
import Moment from "moment";
import HistoryIcon from "@mui/icons-material/History";

function ListView(props) {
  const cacheState = React.useContext(CacheStateContext);
  const cacheDispatch = React.useContext(CacheDispatchContext);
  const classes = Style();
  const history = useHistory();
  const { path, code } = useParams();
  const pathName =
    path === "tissues"
      ? "Tissue"
      : path === "docgroups"
      ? "Document Segregation"
      : path === "hospitals"
      ? "Hospital"
      : path === "diagnoses"
      ? "Diagnosis"
      : path === "procedures"
      ? "Procedure"
      : path === "procedureGroup"
      ? "Procedure Group"
      : path === "drugs"
      ? "Drug"
      : path === "clinicalUnit"
      ? "Test Unit"
      : path === "clinicalAttribute"
      ? "Clinical Attribute"
      : path;
  const moduleName = pathName
    ? pathName[0].toUpperCase() + pathName.slice(1)
    : "";
  const RULES_PARAMS = [
    "procedureRule",
    "diagnosisRule",
    "documentRule",
    "clinicalTermsRule",
  ];
  const listParam = [
    "proceduresList",
    "diagnosisList",
    "drugsList",
    "tissuesList",
    "evidenceList",
  ];
  const ruleDisplayText = {
    procedureRule: "Procedure Rule",
    diagnosisRule: "Diagnosis Rule",
    documentRule: "Document Rule",
    clinicalTermsRule: "Clinical Terms Rule",
  };
  const apiFetch = useApiFetch();
  const [viewData, setViewData] = React.useState({});
  const [selectInsurer, setSelectInsurer] = useState("vitraya");
  const location = useLocation().search;
  const getInsurer = new URLSearchParams(location).get("org");
  const [confirmInsurer, setConfirmInsurer] = useState([]);
  const [loading, setLoading] = React.useState(false);
  const [caseToggle, setCaseToggle] = React.useState("SETTLEMENT");
  const [proCode, setProCode] = useState();
  const [ruleId, setRuleId] = useState("");
  const [noCaseType, setNoCaseType] = useState("show");
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const insurers = ["vitraya", "starhealth", "nivabupa", "ML", "bajaj"];
    const resultInsurer = [];
    apiFetch(
      path === "rules"
        ? `/${path}/${code}?org=${getInsurer}`
        : `/${path}/${code}`
    )
      .then((data) => {
        const resultData = path === "hospitals" ? data.result : data;
        setViewData(resultData);
        const proc = path === "rules" && data["procedures"]["procedure_code"];
        proc.includes("_preauth") && setCaseToggle("PRE_AUTH");
        proc.includes("_pre auth") && setCaseToggle("PRE_AUTH");
        path === "rules" && setProCode(proc);
      })
      .catch((error) => console.log(error));
    insurers.forEach((insurer) => {
      path === "rules" &&
        apiFetch(
          `/rules/exists/${code}?org=${
            insurer === "nivabupa" ? "maxbupa" : insurer
          }`
        )
          .then((data) => {
            data === true && resultInsurer.push(insurer);
          })
          .catch((error) => console.log(error));
    });
    setConfirmInsurer(resultInsurer);

    setSelectInsurer(getInsurer === "nivabupa" ? "maxbupa" : getInsurer);
  }, []);

  useEffect(() => {
    setLoading(true);
    apiFetch(
      `/${path}/${ruleId !== "" ? ruleId : code}?org=${
        selectInsurer === "nivabupa" ? "maxbupa" : selectInsurer
      }`
    )
      .then((data) => {
        const resultData = path === "hospitals" ? data.result : data;

        setViewData(resultData);
        setLoading(false);
      })
      .catch((error) => console.log(error));
  }, [selectInsurer]);

  const SelectCaseTogg = () => {
    let res = {};
    if (caseToggle === "PRE_AUTH") {
      res = {
        ...res,
        ...{
          ["procedureCode"]: [
            proCode.includes("_preauth") === false
              ? proCode + "_preauth"
              : proCode,
          ],
        },
      };
    } else if (caseToggle === "SETTLEMENT") {
      res = {
        ...res,
        ...{
          ["procedureCode"]: [
            proCode.includes("_preauth") === false
              ? proCode
              : proCode.replace("_preauth", ""),
          ],
        },
      };
    }
    return res;
  };
  useEffect(() => {
    setLoading(true);
    console.log(proCode);
    const data = proCode && SelectCaseTogg();

    path === "rules" &&
      data?.procedureCode &&
      apiFetch(`/rules/searchPcode?org=${selectInsurer}`, data, "JSON")
        .then((data) => {
          data.length === 0 || data["message"] || data === "Keyword not found"
            ? setNoCaseType("notShow")
            : setNoCaseType("show");
          setRuleId(data[0].id);
        })
        .catch((error) => {
          console.log(error);
        });

    ruleId !== "" &&
      apiFetch(`/rules/${ruleId}?org=${selectInsurer}`)
        .then((data) => {
          setViewData(data);
        })
        .catch((error) => console.log(error));

    const insurers = ["vitraya", "starhealth", "maxbupa", "ML", "bajaj"];
    const resultInsurer = [];
    insurers.forEach((insurer) => {
      ruleId !== "" &&
        apiFetch(`/rules/exists/${ruleId}?org=${insurer}`)
          .then((data) => {
            data === true && ruleId !== "" && resultInsurer.push(insurer);
          })
          .catch((error) => console.log(error));
    });
    ruleId !== "" && setConfirmInsurer(resultInsurer);

    setLoading(false);
  }, [caseToggle, ruleId]);

  const handleEditClick = () => {
    history.push(
      path === "rules"
        ? `/${path}/edit/${ruleId !== "" ? ruleId : code}?org=${selectInsurer}`
        : `/${path}/edit/${code}`
    );
  };

  const getFieldName = (text = "") => {
    const fieldName =
      text.length > 0 &&
      text !== "rule_template" &&
      text !== "query_rule" &&
      text !== "rules_configuration"
        ? text === "fk_clinical_unit"
          ? "Clinical Unit"
          : text.includes("_flag")
          ? (text[0].toUpperCase() + text.slice(1))
              .replace("_flag", "")
              .split("_")
              .join(" ")
          : (text[0].toUpperCase() + text.slice(1)).split("_").join(" ")
        : "";
    return fieldName;
  };

  const chipDisplay = (text, index = 0) => {
    return (
      <Chip
        key={`${text.slice(0, 5)}_${text.length}_${index}`}
        label={`${text}`}
        variant="outlined"
        // color='primary'

        className={classes.chipDisplay}
      ></Chip>
    );
  };
  const handleSelectInsurer = (option) => {
    setSelectInsurer(option);
  };

  return (
    <Grid container direction="column" justify="center" spacing={4}>
      <Grid item container direction="row" justify="space-between">
        <Grid item style={{ display: "flex" }}>
          <Grid item style={{ paddingTop: "10px" }}>
            <BackButton />
          </Grid>
          <Grid item>
            {path === "rules" && noCaseType === "show" ? (
              <FormMenu
                options={confirmInsurer}
                handleMenuItemClick={handleSelectInsurer}
                selectOptionOnly={true}
              />
            ) : (
              ""
            )}
          </Grid>
        </Grid>
        {path === "rules" && (
          <ToggleButtonGroup
            color="primary"
            value={caseToggle}
            exclusive
            aria-label="Platform"
          >
            <ToggleButton
              value="SETTLEMENT"
              onClick={() => {
                setCaseToggle("SETTLEMENT");
              }}
            >
              Settlement
            </ToggleButton>
            <ToggleButton
              value="PRE_AUTH"
              onClick={() => {
                setCaseToggle("PRE_AUTH");
              }}
            >
              Pre Authorization
            </ToggleButton>
          </ToggleButtonGroup>
        )}

        <Grid item style={{ marginRight: 20 }}>
          {path === "rules" && (
            <Grid style={{ display: "flex", justifyContent: "space-between" }}>
              <Grid>
                <Typography
                  variant="p"
                  // display='inline'
                  // style={{ opacity: 0.9 }}
                  // gutterBottom
                >
                  {viewData &&
                  viewData &&
                  viewData.last_modified_by &&
                  viewData.last_modified_by !== null
                    ? `Last modified  by ${viewData.last_modified_by.replace(
                        /^\w/,
                        (c) => c.toUpperCase()
                      )} at ${Moment(viewData.last_modified_at).format(
                        "h:mm:ss a, DD-MM-YYYY"
                      )}`
                    : "No Records for Modified Date"}
                </Typography>
              </Grid>
              <Grid
                style={{ marginLeft: 10 }}
                onClick={() => setShowHistory(true)}
              >
                <HistoryIcon />
              </Grid>
            </Grid>
          )}
          {noCaseType === "show" && path !== "annotation" && (
            <FormButton buttonText="Edit" handleButtonClick={handleEditClick} />
          )}
        </Grid>
      </Grid>

      <Grid item style={{ marginLeft: 100 }}>
        <Grid
          item
          container
          direction="column"
          alignItems="flex-start"
          spacing={4}
        >
          {path === "clinicalUnit" ? (
            <Card className={classes.cardRoot}>
              <ClinicalUnitListView viewData={viewData} />
            </Card>
          ) : path === "clinicalAttribute" ? (
            <Card className={classes.cardRoot}>
              <ViewClinicalAttribute viewData={viewData} />
            </Card>
          ) : path === "docgroups" ? (
            <Card className={classes.cardRoot}>
              <ViewDocumentType viewData={viewData} />
            </Card>
          ) : (
            <Fragment>
              {loading === false ? (
                <Card className={classes.cardRoot}>
                  {viewData && noCaseType === "show" && (
                    <Grid container direction="column">
                      <Grid
                        item
                        style={
                          path === "rules"
                            ? {
                                marginBottom: 10,
                                display: "flex",
                                justifyContent: "space-between",
                              }
                            : { marginBottom: 10 }
                        }
                      >
                        <Typography
                          variant="h6"
                          display="inline"
                          style={{ opacity: 0.6 }}
                          gutterBottom
                        >
                          {path === "rules"
                            ? `${caseToggle} ${moduleName} for ${selectInsurer}`
                            : ` ${moduleName}${
                                viewData && viewData.name ? " - " : ""
                              }`}
                        </Typography>
                        <Typography
                          variant="h6"
                          display="inline"
                          style={{
                            padding: 10,
                            fontWeight: 500,
                            verticalAlign: "center",
                          }}
                          gutterBottom
                        >
                          {viewData.name || ""}
                        </Typography>
                      </Grid>
                      <Grid item style={{ padding: 10 }}>
                        {viewData && (
                          <Table
                            style={{
                              width: "96%",
                              border: "1px solid #e0e0e0",
                            }}
                          >
                            <TableBody>
                              {path === "rules" && (
                                <RulesListView
                                  viewData={viewData}
                                  fieldName="procedures"
                                />
                              )}
                              {RULES_PARAMS.map((ruleParam) => {
                                if (
                                  path === "rules" &&
                                  viewData &&
                                  viewData[ruleParam]
                                ) {
                                  return (
                                    <RulesListView
                                      viewData={viewData}
                                      fieldName={ruleParam}
                                      ruleHeaderText={
                                        ruleDisplayText[ruleParam]
                                      }
                                      RULES_PARAMS={RULES_PARAMS}
                                    />
                                  );
                                }
                              })}
                              <TableRow>
                                {path === "docgroups" &&
                                  viewData &&
                                  viewData.hospital_code && (
                                    <FeildDisplay
                                      displayName={"Hospital Code"}
                                      fieldValue={viewData.hospital_code}
                                      displayField="STRING"
                                    />
                                  )}
                              </TableRow>
                              {Object.entries(viewData).map((aliasObj, i) => {
                                if (
                                  aliasObj[0] === "id" ||
                                  aliasObj[0] === "_id" ||
                                  aliasObj[0] === "name" ||
                                  aliasObj[0] === "modification_history" ||
                                  aliasObj[0] === "last_modified_at" ||
                                  aliasObj[0] === "last_modified_by" ||
                                  aliasObj[0] === "created_at" ||
                                  aliasObj[0] === "created_by" ||
                                  (aliasObj[0] !== "alias" &&
                                    Array.isArray(aliasObj[1]) &&
                                    aliasObj[1].length <= 0) ||
                                  (path === "rules" &&
                                    aliasObj[0] === "procedures") ||
                                  (path === "rules" &&
                                    (aliasObj[0] === "rule_template" ||
                                      aliasObj[0] === "rules_configuration" ||
                                      RULES_PARAMS.includes(aliasObj[0]) ||
                                      listParam.includes(aliasObj[0]) ||
                                      aliasObj[0] === "evidence" ||
                                      aliasObj[0] === "drug" ||
                                      aliasObj[0] === "tissue" ||
                                      aliasObj[0] === "diagnosis" ||
                                      aliasObj[0] === "clinicalAttributes" ||
                                      aliasObj[0] ===
                                        "clinicalAttributeKeywordList" ||
                                      aliasObj[0] === "query_rule")) ||
                                  aliasObj[0] === "overrides" ||
                                  aliasObj[0] ===
                                    "distributed_attribute_value" ||
                                  aliasObj[0] === "tabular" ||
                                  (path === "docgroups" &&
                                    (aliasObj[0] === "docgroup_id" ||
                                      aliasObj[0] === "hospital_id" ||
                                      aliasObj[0] === "hospital_code"))
                                )
                                  return;
                                return (
                                  <TableRow key={i}>
                                    <TableCell
                                      component="th"
                                      scope="row"
                                      style={{
                                        width: "25%",
                                        padding: 8,
                                      }}
                                      padding={"none"}
                                    >
                                      <Typography
                                        variant="body2"
                                        style={{
                                          padding: 10,
                                          fontSize: 14,
                                          fontWeight: 500,
                                          opacity: "0.5",
                                        }}
                                      >
                                        {getFieldName(aliasObj[0])}
                                      </Typography>
                                    </TableCell>
                                    <TableCell
                                      align="left"
                                      style={{
                                        paddingLeft: `${
                                          typeof aliasObj[1] === "string" ||
                                          typeof aliasObj[1] === "boolean"
                                            ? 10
                                            : 0
                                        }`,
                                        padding: 8,
                                      }}
                                      padding={"none"}
                                    >
                                      {aliasObj[0] === "alias" &&
                                      aliasObj[1].length <= 0 ? (
                                        <Typography
                                          variant="body2"
                                          style={{
                                            verticalAlign: "center",
                                            opacity: "0.7",
                                            fontWeight: 500,
                                            fontSize: 14,
                                          }}
                                        >
                                          Aliases - None
                                        </Typography>
                                      ) : aliasObj[1] !== null &&
                                        aliasObj[0] === "number_range" ? (
                                        <Typography variant="body2">
                                          {chipDisplay(
                                            ` Lower Limit : ${aliasObj[1].lower_limit} `
                                          )}
                                          {chipDisplay(
                                            ` Upper Limit : ${aliasObj[1].upper_limit} `
                                          )}
                                        </Typography>
                                      ) : aliasObj[1] !== null &&
                                        aliasObj[0] ===
                                          "text_possible_values" ? (
                                        <DisplayTextPossibleValues
                                          textValue={aliasObj[1]}
                                        />
                                      ) : (
                                        <Typography
                                          variant="body2"
                                          component="div"
                                        >
                                          {typeof aliasObj[1] === "string" ||
                                          typeof aliasObj[1] === "boolean" ||
                                          typeof aliasObj[1] === "number"
                                            ? String(aliasObj[1])
                                            : Array.isArray(aliasObj[1])
                                            ? aliasObj[1].map((data, index) => {
                                                return typeof data ===
                                                  "string" ? (
                                                  chipDisplay(data, index)
                                                ) : typeof data === "object" &&
                                                  data.name ? (
                                                  chipDisplay(data.name, index)
                                                ) : data &&
                                                  Array.isArray(data) &&
                                                  data.length > 0 ? (
                                                  <Card
                                                    variant="outlined"
                                                    key={`nested_${index}`}
                                                    style={{
                                                      padding: 8,
                                                      marginBottom: 5,
                                                      display: "inline-block",
                                                      marginRight: 5,
                                                    }}
                                                  >
                                                    {data.map(
                                                      (dataItem, itemIndex) =>
                                                        typeof dataItem ===
                                                        "string"
                                                          ? chipDisplay(
                                                              dataItem,
                                                              itemIndex
                                                            )
                                                          : ""
                                                    )}
                                                  </Card>
                                                ) : (
                                                  ""
                                                );
                                              })
                                            : typeof aliasObj[1] === "object"
                                            ? aliasObj[1] && aliasObj[1].name
                                              ? aliasObj[1].name
                                              : ""
                                            : ""}
                                        </Typography>
                                      )}
                                    </TableCell>
                                  </TableRow>
                                );
                              })}

                              {path === "clinicalAttribute" &&
                                viewData &&
                                viewData.overrides &&
                                viewData.overrides.length > 0 && (
                                  <Fragment>
                                    <TableRow>
                                      <TableCell
                                        colSpan={2}
                                        padding={"none"}
                                        style={{ padding: 8 }}
                                      >
                                        <Typography
                                          variant="body2"
                                          style={{
                                            padding: 10,
                                            fontWeight: 500,
                                            opacity: "0.5",
                                            fontSize: 14,
                                          }}
                                        >
                                          Overrides
                                        </Typography>

                                        <DynamicAccordionAdd
                                          type={"VIEW"}
                                          accordionOverrideList={
                                            viewData.overrides
                                          }
                                        />
                                      </TableCell>
                                    </TableRow>
                                    <TableRow>
                                      <FeildDisplay
                                        displayName={"Tabular"}
                                        fieldValue={viewData}
                                        displayField={"tabular"}
                                      />
                                    </TableRow>
                                    <TableRow>
                                      <FeildDisplay
                                        displayName={
                                          "Distibuted attribute value"
                                        }
                                        fieldValue={viewData}
                                        displayField={
                                          "distributed_attribute_value"
                                        }
                                      />
                                    </TableRow>
                                  </Fragment>
                                )}
                            </TableBody>
                          </Table>
                        )}
                      </Grid>
                    </Grid>
                  )}
                  {noCaseType === "notShow" && (
                    <Grid container>
                      <Grid item style={{ padding: "35px" }}>
                        <h3>
                          There is no {caseToggle} case type rule for this
                          procedure in {selectInsurer}
                        </h3>
                      </Grid>
                    </Grid>
                  )}
                </Card>
              ) : (
                <Loading />
              )}
            </Fragment>
          )}
        </Grid>
      </Grid>
      <FormDialog
        openDialog={showHistory}
        setOpenDialog={setShowHistory}
        viewDataInComponent="ppHistory"
        data={viewData}
      />
      {/* {loading === true && <OverlayLoader openLoader={loading} />} */}
    </Grid>
  );
}

export default ListView;

function SingleNestedObjectDisplay(props) {
  const {
    fieldList = [],
    fieldNameList = [],
    fieldNameObj = { fieldTitle: "", fieldName: "" },
  } = props;

  const classes = Style();
  return (
    <Fragment>
      {fieldList &&
        fieldList.map((field) => {
          return (
            fieldNameList &&
            fieldNameList.map((fieldName, index) => {
              return (
                <Fragment key={`${fieldName}_${index}`}>
                  <Typography
                    variant="body2"
                    style={{
                      padding: 10,
                      fontWeight: 500,
                    }}
                    display="inline"
                  >
                    {`${fieldName[0].toUpperCase() + fieldName.slice(1)}: `}
                  </Typography>
                  {field &&
                    field[`${fieldName}`] &&
                    field[`${fieldName}`].map((arrString, index) => {
                      return (
                        <Fragment key={`${arrString}_alias_${index}`}>
                          <Chip
                            label={`${arrString}`}
                            variant="outlined"
                            className={classes.chipDisplay}
                          ></Chip>
                        </Fragment>
                      );
                    })}
                  <br />
                </Fragment>
              );
            })
          );
          return;
        })}
    </Fragment>
  );
}

function DisplayTextPossibleValues(props) {
  const { textValue } = props;
  const classes = Style();
  return (
    <Fragment>
      {textValue.map((val, index) => {
        return (
          <Fragment key={`textvalue${index}`}>
            <Typography
              variant="body2"
              style={{
                padding: 10,
                fontWeight: 500,
              }}
            >
              {"Text Value : " + val.text_value}
            </Typography>
            <Typography
              variant="body2"
              display="inline"
              style={{
                padding: 10,
                fontWeight: 500,
              }}
            >
              {"Alias :"}
            </Typography>
            {val.text_value_alias.map((alias, index) => {
              return (
                <Fragment key={`textvaluealias${index}`}>
                  <Chip
                    label={`${alias}`}
                    variant="outlined"
                    className={classes.chipDisplay}
                  ></Chip>
                </Fragment>
              );
            })}
          </Fragment>
        );
      })}
    </Fragment>
  );
}
function FeildDisplay(props) {
  const { displayName, fieldValue, displayField, ruleSelected = {} } = props;

  return (
    <Fragment>
      {fieldValue && (
        <Fragment>
          <TableCell
            component="th"
            scope="row"
            style={{ padding: 8 }}
            padding={"none"}
          >
            <Typography
              variant="body2"
              style={{
                padding: 10,
                fontWeight: 500,
                opacity: "0.5",
                fontSize: 14,
              }}
            >
              {displayName}
            </Typography>
          </TableCell>
          <TableCell align="left" style={{ padding: 8 }} padding={"none"}>
            <Typography variant="body2">
              {displayField === "STRING"
                ? fieldValue
                : displayField === "procedure_code" &&
                  fieldValue["procedure_code"].includes("_preauth")
                ? `${fieldValue[`${displayField}`].replace("_preauth", "")}`
                : `${fieldValue[`${displayField}`]}`}
            </Typography>
          </TableCell>
        </Fragment>
      )}
    </Fragment>
  );
}

function RulesListView(props) {
  const { viewData, fieldName, RULES_PARAMS = [] } = props;
  const [selectedItems, setSelectedItems] = React.useState({
    fk_exc_document: [],
  });

  useEffect(() => {
    if (viewData && viewData.defaultDocumentExclusionList) {
      const items = {
        fk_exc_document: viewData.defaultDocumentExclusionList.map(
          (record) => record.id
        ),
      };
      setSelectedItems({ ...selectedItems, ...items });
    }
  }, [viewData]);
  return (
    <Fragment>
      {fieldName === "procedures" && (
        <Fragment>
          <TableRow>
            <FeildDisplay
              displayName={"Procedure"}
              fieldValue={viewData[`${fieldName}`]}
              displayField="name"
            />
          </TableRow>
          <TableRow>
            <FeildDisplay
              displayName={"Procedure Code"}
              fieldValue={viewData[`${fieldName}`]}
              displayField="procedure_code"
            />
          </TableRow>
          <TableRow>
            <FeildDisplay
              displayName={"SNOMED Code"}
              fieldValue={viewData[`${fieldName}`]}
              displayField="snomedct_code"
            />
          </TableRow>
        </Fragment>
      )}

      {RULES_PARAMS.includes(fieldName) && (
        <Fragment>
          <TableRow style={{ padding: 20 }}>
            <TableCell
              colSpan={2}
              align="left"
              style={{ borderBottom: "none", padding: 20 }}
            >
              <Typography
                variant="body2"
                display="inline"
                style={{ opacity: 0.6 }}
                gutterBottom
              >
                {props.ruleHeaderText}
              </Typography>
              {viewData &&
                viewData[fieldName] &&
                !(
                  "operator" in viewData[fieldName] ||
                  "booleanOperator" in viewData[fieldName]
                ) && (
                  <Typography
                    variant="body2"
                    display="inline"
                    style={{ opacity: 0.6, marginLeft: 20 }}
                    gutterBottom
                  >
                    {"None"}
                  </Typography>
                )}
            </TableCell>
          </TableRow>
          {viewData &&
            viewData[fieldName] &&
            ("operator" in viewData[fieldName] ||
              "booleanOperator" in viewData[fieldName]) && (
              <TableRow>
                <TableCell
                  colSpan={2}
                  align="left"
                  style={{ padding: 8 }}
                  padding={"none"}
                >
                  <ViewRules
                    editData={[viewData]}
                    selectedItems={selectedItems}
                    setSelectedItems={setSelectedItems}
                    fieldsDisabled={true}
                    field={fieldName}
                  />
                </TableCell>
              </TableRow>
            )}
        </Fragment>
      )}
    </Fragment>
  );
}
