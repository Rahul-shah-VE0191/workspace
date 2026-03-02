import React, { useState, useEffect, Fragment, useRef } from "react";
import { Link, Paper, Typography, Grid, Divider } from "@material-ui/core";
import useApiFetch from "../../../hooks/useApiFetch";
import { useParams, useHistory, useLocation } from "react-router-dom";
import FormMultiSelect from "../../atoms/FormComponents/FormMultiSelect";
import FormMultiSelectCustomFocus from "../../atoms/FormComponents/FormMultiSelectCustomFocus";
import FormAutocomplete from "../../atoms/FormComponents/FormAutocomplete";
import FormTextField from "../../atoms/FormComponents/FormTextField";
import FormTextArea from "../../atoms/FormComponents/FormTextArea";

import TreeView from "@material-ui/lab/TreeView";
import TreeItem from "@material-ui/lab/TreeItem";

import SvgIcon from "@material-ui/core/SvgIcon";
import { fade, makeStyles, withStyles } from "@material-ui/core/styles";
import { map, remove, pick, omit } from "lodash";
import Style from "./style";

import DeleteDialog from "../../atoms/CustomComponents/DeleteDialog";
import OverlayLoader from "../../atoms/CustomComponents/OverlayLoader";
import DeleteIcon from "@material-ui/icons/Delete";
import { red } from "@material-ui/core/colors";
import IconButton from "@material-ui/core/IconButton";
import LowPriorityIcon from "@material-ui/icons/LowPriority";
import {
  CacheDispatchContext,
  CacheStateContext,
} from "../../../context/cache-context";

function AddEditRules(props) {
  const {
    editData,
    rulesConfigurationList,
    setRulesConfigurationList,
    headerRuleText = "Configure Rules",
    type,
    handleListReorderClick,
    fieldName = "",
    ruleExpanded = [],
    selectInsurer,
  } = props;
  const apiFetch = useApiFetch();
  const { documentSegregationList = {} } = React.useContext(CacheStateContext);
  const { path = "", viewName = "", code = "" } = useParams();
  const location = useLocation();

  const moduleName = path ? path[0].toUpperCase() + path.slice(1) : "";
  const history = useHistory();

  const [expanded, setExpanded] = useState([
    "main",
    "sub_1",
    "sub_1_1",
    `${fieldName}_main`,
    `sub_${fieldName}_1`,
    `${fieldName}_1`,
  ]);
  const [selected, setSelected] = React.useState([]);
  const [focusFieldId, setFocusFieldId] = React.useState("");
  const isEditOrCreate =
    (viewName && viewName === "edit") ||
    (location && location.pathname && location.pathname.includes("create"));
  const [openDialog, setOpenDialog] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const ruleType = [
    "QUERYLOGIC",
    "PROCEDURERULE",
    "DIAGNOSISRULE",
    "DOCUMENTRULE",
  ];
  const rulesOperatorList = [
    {
      id: "AND",
      name: "All of the following statements should be true",
      category: "Compound",
    },
    {
      id: "OR",
      name: "Any of the following statements should be true",
      category: "Compound",
    },
    {
      id: "ANY_OF_N_VALUES_IS_PRESENT",
      name: "Any specified number of values Present",
      category: "Simple",
    },
    {
      id: "ALL_OF_THE_VALUES_ARE_PRESENT",
      name: "All values should be present",
      category: "Simple",
    },
    // ...(type && !ruleType.includes(type)
    //   ? [
    { id: "VALUE_IN_RANGE", name: "Values in Range", category: "Simple" },
    {
      id: "VALUE_GREATER_THAN",
      name: "Value greater than ",
      category: "Simple",
    },
    {
      id: "VALUE_GREATER_THAN_EQUAL_TO",
      name: "Value greater than equal to",
      category: "Simple",
    },

    {
      id: "VALUE_LESS_THAN",
      name: "Value less than",
      category: "Simple",
    },
    {
      id: "VALUE_LESS_THAN_EQUAL_TO",
      name: "Value less than equal to",
      category: "Simple",
    },
    { id: "VALUE_EQUAL_TO", name: "Value Equal to", category: "Simple" },
    {
      id: "VALUE_NOT_EQUAL_TO",
      name: "Value not Equal to",
      category: "Simple",
    },
    { id: "VALUE_IN", name: "Value In", category: "Simple" },
    { id: "VALUE_NOT_IN", name: "Value not  in", category: "Simple" },
    //   ]
    // : ''),
  ];

  const operatorFieldsList = {
    ANY_OF_N_VALUES_IS_PRESENT: {
      operator: "ANY_OF_N_VALUES_IS_PRESENT",
      numberOfValues: null,
      entityName: null,
      valuesToFind: [],
      documentInclusionList: [],
      documentExclusionList: [],
    },
    ALL_OF_THE_VALUES_ARE_PRESENT: {
      operator: "ALL_OF_THE_VALUES_ARE_PRESENT",
      entityName: null,
      valuesToFind: [],
      documentInclusionList: [],
      documentExclusionList: [],
    },
    VALUE_IN_RANGE: {
      operator: "VALUE_IN_RANGE",
      valueToCompare: null,
      range: [null, null],
    },
    VALUE_GREATER_THAN: {
      operator: "VALUE_GREATER_THAN",
      valueToCompare: null,
      value: null,
    },
    VALUE_LESS_THAN: {
      operator: "VALUE_LESS_THAN",
      valueToCompare: null,
      value: null,
    },
    VALUE_GREATER_THAN_EQUAL_TO: {
      operator: "VALUE_GREATER_THAN_EQUAL_TO",
      valueToCompare: null,
      value: [],
    },
    VALUE_LESS_THAN_EQUAL_TO: {
      operator: "VALUE_LESS_THAN_EQUAL_TO",
      valueToCompare: null,
      value: [],
    },
    VALUE_EQUAL_TO: {
      operator: "VALUE_EQUAL_TO",
      valueToCompare: null,
      value: null,
    },
    VALUE_NOT_EQUAL_TO: {
      operator: "VALUE_NOT_EQUAL_TO",
      valueToCompare: null,
      value: null,
    },
    VALUE_IN: {
      operator: "VALUE_IN",
      valueToCompare: null,
      value: [],
    },
    VALUE_NOT_IN: {
      operator: "VALUE_NOT_IN",
      valueToCompare: null,
      value: [],
    },

    AND: { booleanOperator: "AND", statements: [] },
    OR: { booleanOperator: "OR", statements: [] },
  };

  useEffect(() => {
    if (
      (editData && editData.length <= 0) ||
      !editData ||
      (editData &&
        editData[0] &&
        editData[0].rules_configuration &&
        editData[0].rules_configuration.id) ||
      (editData[0] &&
        editData[0].rules_configuration &&
        editData[0].rules_configuration.statements &&
        editData[0].rules_configuration.statements[0] &&
        editData[0].rules_configuration.statements[0].id)
    )
      return;

    editData.map((data) => {
      if (type && type === "RULELOGIC") {
        const rulesConfigData = handleExtractionForUI([
          data.rules_configuration,
        ]);
        setRulesConfigurationList(rulesConfigData);

        viewName &&
          viewName === "edit" &&
          props.setNewRulesConfigurationList &&
          props.setNewRulesConfigurationList(rulesConfigData);
      }
    });
  }, [editData]);
  const handleItemsSelect = (items) => {
    props.setSelectedItems({ ...props.selectedItems, ...items });
  };

  const confirmDelete = () => {
    setOpenDialog(true);
  };

  const handleDelete = (dataId) => {
    const data = { id: dataId };
    setLoading(true);
    apiFetch(`/${path}/${code}?org=${selectInsurer}`, {
      method: "DELETE",
      data: data,
    })
      .then((result) => {
        setLoading(false);
        history.push("/rules");
      })
      .catch((error) => {
        console.log(error);
      });
  };

  function MinusSquare(props) {
    return (
      <SvgIcon fontSize="inherit" style={{ width: 14, height: 14 }} {...props}>
        {/* tslint:disable-next-line: max-line-length */}
        <path d="M22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0zM17.873 11.023h-11.826q-.375 0-.669.281t-.294.682v0q0 .401.294 .682t.669.281h11.826q.375 0 .669-.281t.294-.682v0q0-.401-.294-.682t-.669-.281z" />
      </SvgIcon>
    );
  }
  function PlusSquare(props) {
    return (
      <SvgIcon fontSize="inherit" style={{ width: 14, height: 14 }} {...props}>
        {/* tslint:disable-next-line: max-line-length */}
        <path d="M22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0zM17.873 12.977h-4.923v4.896q0 .401-.281.682t-.682.281v0q-.375 0-.669-.281t-.294-.682v-4.896h-4.923q-.401 0-.682-.294t-.281-.669v0q0-.401.281-.682t.682-.281h4.923v-4.896q0-.401.294-.682t.669-.281v0q.401 0 .682.281t.281.682v4.896h4.923q.401 0 .682.281t.281.682v0q0 .375-.281.669t-.682.294z" />
      </SvgIcon>
    );
  }

  function CloseSquare(props) {
    return (
      <SvgIcon
        className="close"
        fontSize="inherit"
        style={{ width: 14, height: 14 }}
        {...props}
      >
        {/* tslint:disable-next-line: max-line-length */}
        <path d="M17.485 17.512q-.281.281-.682.281t-.696-.268l-4.12-4.147-4.12 4.147q-.294.268-.696.268t-.682-.281-.281-.682.294-.669l4.12-4.147-4.12-4.147q-.294-.268-.294-.669t.281-.682.682-.281.696 .268l4.12 4.147 4.12-4.147q.294-.268.696-.268t.682.281 .281.669-.294.682l-4.12 4.147 4.12 4.147q.294.268 .294.669t-.281.682zM22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0z" />
      </SvgIcon>
    );
  }

  const StyledTreeItem = withStyles((theme) => ({
    iconContainer: {
      "& .close": {
        opacity: 0.3,
      },
    },

    group: {
      marginLeft: 7,
      paddingLeft: 18,
      borderLeft: `1px dashed ${fade(theme.palette.text.primary, 0.4)}`,
    },
  }))((props) => <TreeItem {...props} />);

  const useStyles = makeStyles({
    root: {
      // height: 264,
      flexGrow: 1,

      //maxWidth: 400,
    },
    line: {
      position: "relative",
      "div::before": {
        pointerEvents: "none",
        content: '""',
        position: "absolute",
        width: 14,
        left: 10,
        top: 25,
        borderBottom: "1px dotted #bdbdbd",
      },
    },
  });
  const classes = useStyles();
  const customClasses = Style();
  useEffect(() => {
    if (expanded && expanded.length <= 6) {
      setExpanded((oldState) => [...oldState, ...ruleExpanded]);
    }
  }, [ruleExpanded]);

  const handleSelectedOperator = (value, field) => {
    if (
      value === null &&
      rulesConfigurationList.length === 1 &&
      field.parentId === "1"
    ) {
      const newList = [
        {
          id: 1,
          level: 1,
          parentId: "1",
        },
      ];
      setRulesConfigurationList(newList);
      props.setNewRulesConfigurationList &&
        props.setNewRulesConfigurationList(newList);
    }

    if (value !== null) {
      if (field && field.parentId) {
        value && (value.id === "AND" || value.id === "OR")
          ? setExpanded([
              ...expanded,
              `${field.parentId}_1`,
              `sub_${field.parentId}`,
              `sub_${fieldName}_${field.parentId}`,
              `${fieldName}_${field.parentId}_1`,
            ])
          : !expanded.includes(field.parentId) &&
            setExpanded([
              ...expanded,
              ...[field.parentId, `${fieldName}_${field.parentId}`],
            ]);
      }
      const operatorObject =
        value && (value.id === "AND" || value.id === "OR")
          ? {
              booleanOperator: value.id,
              statements: [
                {
                  id: 1,
                  level: field.level + 1,
                  parentId: `${field.parentId}_1`,
                },
              ],
            }
          : operatorFieldsList[`${value.id}`];

      const newList = rulesConfigurationList.map((rule, index) =>
        checkingNestedStatement(rule, field, operatorObject)
      );
      setRulesConfigurationList(newList);
      props.setNewRulesConfigurationList &&
        props.setNewRulesConfigurationList(newList);
    }
  };

  const handleAddClick = (field) => {
    const validStatement =
      field && field.statements && field.statements.length > 0;
    const statementId = validStatement
      ? field.statements[field.statements.length - 1].id + 1
      : 1;
    const level = validStatement
      ? field.statements[field.statements.length - 1].level
      : field.level;

    !expanded.includes(`${field.parentId}_${statementId}`) &&
      setExpanded([
        ...expanded,
        ...[
          `${field.parentId}_${statementId}`,
          `${fieldName}_${field.parentId}_${statementId}`,
        ],
      ]);
    const statementList = validStatement
      ? [
          ...field.statements,
          {
            id: statementId,
            level: level,
            parentId: `${field.parentId}_${statementId}`,
          },
        ]
      : [
          {
            id: statementId,
            level: level,
            parentId: `${field.parentId}_${statementId}`,
          },
        ];

    const operatorObject =
      field && field.booleanOperator
        ? {
            booleanOperator: field.booleanOperator,
            statements: [...statementList],
          }
        : {};

    const newList = rulesConfigurationList.map((rule, index) =>
      checkingNestedStatement(rule, field, operatorObject)
    );

    setRulesConfigurationList(newList);
    props.setNewRulesConfigurationList &&
      props.setNewRulesConfigurationList(newList);
  };

  const handleUpdateData = (field) => {
    const operatorObject = field && field.operator ? field : {};

    const updatedList = rulesConfigurationList.map((rule, index) =>
      checkingNestedStatement(rule, field, operatorObject)
    );

    setRulesConfigurationList(updatedList);
    props.setNewRulesConfigurationList &&
      props.setNewRulesConfigurationList(updatedList);
  };

  const handleDeleteClick = (field, fieldOperator = false) => {
    const newList = rulesConfigurationList.map((rule, index) =>
      removeFromNestedStatement(rule, field, fieldOperator)
    );
    const formatData = handleDataExtractionForDb(newList);
    const formattedData = handleExtractionForUI([formatData]);

    setRulesConfigurationList(formattedData);
    props.setNewRulesConfigurationList &&
      props.setNewRulesConfigurationList(formattedData);
  };
  const handleDataExtractionForDb = () => {
    const newList = rulesConfigurationList.map((rule, index) =>
      rule && rule.statements
        ? {
            booleanOperator: rule.booleanOperator,
            statements: extractDataForDB(rule),
          }
        : omit(rule, ["id", "level", "parentId"])
    );
    return newList && newList.length > 0 ? newList[0] : {};
  };
  const handleExtractionForUI = (rules) => {
    const newList = rules.map((rule, index) =>
      rule && rule.statements
        ? {
            id: 1,
            level: 1,
            parentId: "1",
            booleanOperator: rule.booleanOperator,
            statements: extractDataForUI(rule, {
              id: 1,
              level: 1,
              parentId: "1",
            }),
          }
        : { ...rule, ...{ id: 1, level: 1, parentId: "1" } }
    );
    return newList;
  };

  const extractDataForUI = (rule, idData) => {
    return (
      rule &&
      rule.statements.map((statement, index) => {
        if (statement && statement.id) return statement;
        const statementList = rule.statements.filter((item) => item && item.id);

        const statementId =
          rule && rule.statements && rule.statements.length > 0
            ? statementList && statementList.length > 0
              ? statementList[statementList.length - 1].id + 1
              : 1
            : 1;

        const level =
          statementList && statementList.length > 0
            ? statementList[statementList.length - 1].level
            : idData.level + 1;
        statement.id = statementId;
        statement.level = level;
        statement.parentId = `${idData.parentId}_${statementId}`;

        const newSub =
          statement && statement.booleanOperator
            ? [
                `${idData.parentId}_${statementId}`,
                `sub_${idData.parentId}_${statementId}`,
                `sub_${fieldName}_${idData.parentId}_${statementId}`,
              ]
            : [
                `${idData.parentId}_${statementId}`,
                `${fieldName}_${idData.parentId}_${statementId}`,
              ];

        setExpanded((oldState) => [...oldState, ...newSub]);

        if (statement.statements) {
          extractDataForUI(statement, {
            id: statementId,
            level: level,
            parentId: `${idData.parentId}_${statementId}`,
          });
        }
        return statement;
      })
    );
  };

  const extractDataForDB = (rule) => {
    return (
      rule &&
      rule.statements.map((statement, index) => {
        delete statement.id;
        delete statement.parentId;
        delete statement.level;
        if (statement.statements) {
          extractDataForDB(statement);
        }
        return statement;
        // return omit(statement, ['id', 'level', 'parentId']);
      })
    );
  };

  const removeFromNestedStatement = (rule, field, fieldOperator) => {
    if (rule && rule.statements) {
      const newData = rule.statements.map((statement, index) => {
        if (
          statement.id === field.id &&
          statement.level === field.level &&
          statement.parentId === field.parentId
        ) {
          return remove(
            rule.statements,
            (statement) =>
              statement.id === field.id &&
              statement.level === field.level &&
              statement.parentId === field.parentId
          );
        } else {
          removeFromNestedStatement(statement, field);
          return statement;
        }
      });

      const newStatement =
        rule.statements && rule.statements.length > 0
          ? [...rule.statements]
          : [{ id: 1, level: rule.level + 1, parentId: `${rule.parentId}_1` }];
      return {
        ...rule,
        ...{
          statements: newStatement,
        },
      };
    } else {
      return rule;
    }
  };

  const checkingNestedStatement = (rule, field, operatorObject) => {
    if (
      rule &&
      rule.id === field.id &&
      rule.level === field.level &&
      rule.parentId === field.parentId
    ) {
      return {
        id: field.id,
        level: field.level,
        parentId: field.parentId,
        ...operatorObject,
      };
    } else if (rule && rule.statements) {
      const newData = rule.statements.map((statement, index) =>
        statement.id === field.id &&
        statement.level === field.level &&
        statement.parentId === field.parentId
          ? {
              id: field.id,
              level: field.level,
              parentId: field.parentId,
              ...operatorObject,
            }
          : checkingNestedStatement(statement, field, operatorObject)
      );

      return { ...rule, statements: newData };
    } else {
      return rule;
    }
  };

  function renderNestedInputs(nestedCondition, parentIndex) {
    const fetchedParentId = parentIndex === undefined ? "1" : parentIndex;
    return (
      <Grid item xs={12} style={{ padding: 20 }}>
        <StyledTreeItem nodeId={`sub_${fieldName}_${fetchedParentId}`}>
          {nestedCondition && nestedCondition.length > 0
            ? nestedCondition.map((statementValue, index) => {
                const choosenNestedOperator =
                  statementValue &&
                  statementValue.booleanOperator &&
                  statementValue.booleanOperator.length > 0
                    ? rulesOperatorList.find(
                        (item) => item.id === statementValue.booleanOperator
                      )
                    : statementValue &&
                      statementValue.operator &&
                      statementValue.operator.length > 0
                    ? rulesOperatorList.find(
                        (item) => item.id === statementValue.operator
                      )
                    : {};

                return (
                  <Fragment>
                    <Grid
                      item
                      xs={12}
                      className={classes.nodeIDStyle}
                      style={{
                        marginLeft: `-18px`,
                        top: "-10px !important",
                      }}
                    >
                      <Typography
                        variant="caption"
                        style={{ backgroundColor: "#bbdefb" }}
                      >
                        {statementValue &&
                          statementValue.parentId &&
                          statementValue.parentId.split("_").join(".")}
                      </Typography>
                    </Grid>
                    <Grid
                      container
                      style={{
                        border: "1px solid #bdbdbd",
                        padding: 10,
                        marginBottom: 10,
                      }}
                      //className={customClasses.lineStyle}
                      key={`operatorStatement_${statementValue.parentId}`}
                    >
                      <Grid
                        item
                        xs={12}
                        className={customClasses.lineStyle}
                        style={{
                          marginLeft: `-29px`,
                          top: 10,
                        }}
                      ></Grid>

                      <Grid item xs={12} container justify="space-between">
                        <Grid item lg={5} md={7} sm={10} xs={12}>
                          <FormAutocomplete
                            id={`operatorsList`}
                            manualOption={true}
                            placeholder={"Choose Operators"}
                            optionList={rulesOperatorList}
                            setSelectedData={handleSelectedOperator}
                            displayValue={"name"}
                            disabled={
                              props.fieldsDisabled
                                ? props.fieldsDisabled
                                : false
                            }
                            selectedValue={choosenNestedOperator}
                            groupBy={true}
                            groupByField={"category"}
                            fieldId={statementValue}
                            selectInsurer={props.selectInsurer}
                          />
                        </Grid>
                        {statementValue &&
                          statementValue.operator &&
                          (props.fieldsDisabled === undefined ||
                            props.fieldsDisabled === false) && (
                            <Grid
                              item
                              style={{
                                marginLeft: 20,
                                marginTop: 15,
                                cursor: "pointer",
                              }}
                            >
                              <IconButton
                                size="small"
                                onClick={() =>
                                  handleDeleteClick(statementValue)
                                }
                              >
                                <DeleteIcon
                                  fontSize="small"
                                  style={{ color: red[500] }}
                                />
                              </IconButton>
                            </Grid>
                          )}
                        {statementValue &&
                          statementValue.booleanOperator &&
                          (props.fieldsDisabled === undefined ||
                            props.fieldsDisabled === false) && (
                            <Grid
                              item
                              lg={7}
                              md={4}
                              sm={2}
                              xs={12}
                              container
                              justify="flex-end"
                              style={{ marginTop: 25 }}
                            >
                              <Grid item>
                                <Typography
                                  variant="subtitle2"
                                  display={"inline"}
                                  style={{
                                    marginRight: 10,
                                    color: "#3f50b5",
                                    cursor: " pointer",
                                  }}
                                  onClick={() => handleAddClick(statementValue)}
                                >
                                  Add
                                </Typography>

                                <Typography
                                  variant="subtitle2"
                                  display={"inline"}
                                  style={{
                                    color: "#3f50b5",
                                    cursor: " pointer",
                                  }}
                                  onClick={() =>
                                    handleDeleteClick(statementValue)
                                  }
                                >
                                  Delete
                                </Typography>
                              </Grid>
                            </Grid>
                          )}
                      </Grid>
                      {statementValue &&
                      statementValue.statements &&
                      statementValue.statements.length > 0
                        ? renderNestedInputs(
                            statementValue.statements,
                            statementValue.parentId
                          )
                        : statementValue &&
                          statementValue.operator &&
                          chosenDynamicFields(statementValue)}
                    </Grid>
                  </Fragment>
                );
              })
            : ""}
        </StyledTreeItem>
      </Grid>
    );
  }
  const handleToggle = (event, nodeIds) => {
    setExpanded(nodeIds);
  };
  const handleSelect = (event, nodeIds) => {
    setSelected(nodeIds);
  };
  const chosenDynamicFields = (statementValue) => {
    return (
      <Grid item xs={12} style={{ marginLeft: 20 }}>
        {statementValue &&
        statementValue.operator &&
        statementValue.operator === "ANY_OF_N_VALUES_IS_PRESENT" ? (
          <StyledTreeItem
            nodeId={`${fieldName}_${statementValue.parentId}`}
            key={`${statementValue.parentId}`}
          >
            <Grid item xs={12}>
              <UserSpecifiedValuesPresent
                key={`User`}
                statementValue={statementValue}
                setRulesConfigurationList={setRulesConfigurationList}
                handleUpdateData={handleUpdateData}
                fieldsDisabled={
                  props.fieldsDisabled ? props.fieldsDisabled : false
                }
                type={type}
                focusFieldId={focusFieldId}
                setFocusFieldId={setFocusFieldId}
                handleListReorderClick={handleListReorderClick}
              />
            </Grid>
          </StyledTreeItem>
        ) : statementValue &&
          statementValue.operator &&
          statementValue.operator === "ALL_OF_THE_VALUES_ARE_PRESENT" ? (
          <StyledTreeItem nodeId={`${fieldName}_${statementValue.parentId}`}>
            <Grid item xs={12}>
              <AllValuesPresent
                key={`all`}
                statementValue={statementValue}
                setRulesConfigurationList={setRulesConfigurationList}
                handleUpdateData={handleUpdateData}
                fieldsDisabled={
                  props.fieldsDisabled ? props.fieldsDisabled : false
                }
                type={type}
                focusFieldId={focusFieldId}
                setFocusFieldId={setFocusFieldId}
                handleListReorderClick={handleListReorderClick}
              />
            </Grid>
          </StyledTreeItem>
        ) : statementValue &&
          statementValue.operator &&
          statementValue.operator === "VALUE_IN_RANGE" ? (
          <StyledTreeItem nodeId={`${fieldName}_${statementValue.parentId}`}>
            <Grid item xs={12}>
              <ValueInRange
                statementValue={statementValue}
                setRulesConfigurationList={setRulesConfigurationList}
                handleUpdateData={handleUpdateData}
                fieldsDisabled={
                  props.fieldsDisabled ? props.fieldsDisabled : false
                }
                isEditOrCreate={isEditOrCreate}
              />
            </Grid>
          </StyledTreeItem>
        ) : statementValue &&
          statementValue.operator &&
          statementValue.operator === "VALUE_GREATER_THAN" ? (
          <StyledTreeItem nodeId={`${fieldName}_${statementValue.parentId}`}>
            <Grid item xs={12}>
              <ValueGreaterThan
                statementValue={statementValue}
                setRulesConfigurationList={setRulesConfigurationList}
                isEditOrCreate={isEditOrCreate}
                handleUpdateData={handleUpdateData}
                fieldsDisabled={
                  props.fieldsDisabled ? props.fieldsDisabled : false
                }
              />
            </Grid>
          </StyledTreeItem>
        ) : statementValue &&
          statementValue.operator &&
          statementValue.operator === "VALUE_GREATER_THAN_EQUAL_TO" ? (
          <StyledTreeItem nodeId={`${fieldName}_${statementValue.parentId}`}>
            <Grid item xs={12}>
              <ValueGreaterThanEqualTo
                statementValue={statementValue}
                setRulesConfigurationList={setRulesConfigurationList}
                isEditOrCreate={isEditOrCreate}
                handleUpdateData={handleUpdateData}
                fieldsDisabled={
                  props.fieldsDisabled ? props.fieldsDisabled : false
                }
              />
            </Grid>
          </StyledTreeItem>
        ) : statementValue &&
          statementValue.operator &&
          statementValue.operator === "VALUE_LESS_THAN" ? (
          <StyledTreeItem nodeId={`${fieldName}_${statementValue.parentId}`}>
            <Grid item xs={12}>
              <ValueLessThan
                statementValue={statementValue}
                setRulesConfigurationList={setRulesConfigurationList}
                isEditOrCreate={isEditOrCreate}
                handleUpdateData={handleUpdateData}
                fieldsDisabled={
                  props.fieldsDisabled ? props.fieldsDisabled : false
                }
              />
            </Grid>
          </StyledTreeItem>
        ) : statementValue &&
          statementValue.operator &&
          statementValue.operator === "VALUE_LESS_THAN_EQUAL_TO" ? (
          <StyledTreeItem nodeId={`${fieldName}_${statementValue.parentId}`}>
            <Grid item xs={12}>
              <ValueLessThanEqualTo
                statementValue={statementValue}
                setRulesConfigurationList={setRulesConfigurationList}
                isEditOrCreate={isEditOrCreate}
                handleUpdateData={handleUpdateData}
                fieldsDisabled={
                  props.fieldsDisabled ? props.fieldsDisabled : false
                }
              />
            </Grid>
          </StyledTreeItem>
        ) : statementValue &&
          statementValue.operator &&
          statementValue.operator === "VALUE_EQUAL_TO" ? (
          <StyledTreeItem nodeId={`${fieldName}_${statementValue.parentId}`}>
            <Grid item xs={12}>
              <ValueEqualTo
                statementValue={statementValue}
                setRulesConfigurationList={setRulesConfigurationList}
                isEditOrCreate={isEditOrCreate}
                handleUpdateData={handleUpdateData}
                fieldsDisabled={
                  props.fieldsDisabled ? props.fieldsDisabled : false
                }
              />
            </Grid>
          </StyledTreeItem>
        ) : statementValue &&
          statementValue.operator &&
          statementValue.operator === "VALUE_NOT_EQUAL_TO" ? (
          <StyledTreeItem nodeId={`${fieldName}_${statementValue.parentId}`}>
            <Grid item xs={12}>
              <ValueNotEqualTo
                statementValue={statementValue}
                setRulesConfigurationList={setRulesConfigurationList}
                isEditOrCreate={isEditOrCreate}
                handleUpdateData={handleUpdateData}
                fieldsDisabled={
                  props.fieldsDisabled ? props.fieldsDisabled : false
                }
              />
            </Grid>
          </StyledTreeItem>
        ) : statementValue &&
          statementValue.operator &&
          statementValue.operator === "VALUE_IN" ? (
          <StyledTreeItem nodeId={`${fieldName}_${statementValue.parentId}`}>
            <Grid item xs={12}>
              <ValueIn
                statementValue={statementValue}
                setRulesConfigurationList={setRulesConfigurationList}
                isEditOrCreate={isEditOrCreate}
                handleUpdateData={handleUpdateData}
                fieldsDisabled={
                  props.fieldsDisabled ? props.fieldsDisabled : false
                }
              />
            </Grid>
          </StyledTreeItem>
        ) : statementValue &&
          statementValue.operator &&
          statementValue.operator === "VALUE_NOT_IN" ? (
          <StyledTreeItem nodeId={`${fieldName}_${statementValue.parentId}`}>
            <Grid item xs={12}>
              <ValueNotIn
                statementValue={statementValue}
                setRulesConfigurationList={setRulesConfigurationList}
                isEditOrCreate={isEditOrCreate}
                handleUpdateData={handleUpdateData}
                fieldsDisabled={
                  props.fieldsDisabled ? props.fieldsDisabled : false
                }
              />
            </Grid>
          </StyledTreeItem>
        ) : (
          console.log("")
          //''
        )}
      </Grid>
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const data = { rules_configuration: handleDataExtractionForDb() };

    const urlPath =
      viewName && viewName === "edit"
        ? `/rules?org=${selectInsurer}&id=${code}`
        : `/rules`;
    const viewData =
      viewName && viewName === "edit"
        ? { method: "POST", data: JSON.stringify(data) }
        : JSON.stringify(data);

    apiFetch(`${urlPath}`, viewData)
      .then((result) => {
        history.push(`/rules`);
      })
      .catch((error) => {
        console.log(error);
      });
  };
  return (
    <Grid
      container
      direction="column"
      spacing={3}
      style={{ paddingBottom: 10, marginLeft: 5 }}
    >
      {/*  <Grid item container direction='row'>
        <Grid item>
          <BackButton />
        </Grid>
        <Grid item style={{ marginLeft: 30, verticalAlign: 'center' }}>
          <Typography variant='h6'>
            {`${
              viewName && viewName !== '' ? 'Edit' : 'Create'
            }  Rules Configuration`}
          </Typography>
        </Grid>
          </Grid>*/}
      <form onSubmit={handleSubmit}>
        <Fragment>
          {type && type === "RULELOGIC" && (
            <Grid
              item
              lg={5}
              md={7}
              sm={10}
              xs={12}
              style={{ marginBottom: 15, marginTop: 10 }}
              container
            >
              <Grid item>
                <Typography
                  variant="body1"
                  gutterBottom
                  style={{
                    verticalAlign: "center",
                    opacity: "0.7",
                    fontWeight: 500,
                    fontSize: `${
                      location &&
                      location.pathname &&
                      location.pathname.includes("view")
                        ? 14
                        : 16
                    }px`,
                  }}
                >
                  Document Exclusion List
                </Typography>
              </Grid>
              <Grid item container direction="row">
                <Grid item xs={11}>
                  <FormMultiSelect
                    id="fk_exc_document"
                    handleSelect={handleItemsSelect}
                    displayValue="name"
                    placeholder="Choose Document Exclusion List"
                    selectionLimit={10}
                    module={"document"}
                    returnValue={"ALL"}
                    selectedValue={
                      props.selectedItems &&
                      props.selectedItems.fk_exc_document &&
                      props.selectedItems.fk_exc_document.length > 0
                        ? props.selectedItems.fk_exc_document
                        : {}
                    }
                    disabled={
                      props.fieldsDisabled ? props.fieldsDisabled : false
                    }
                  />
                </Grid>
                <Grid item style={{ alignSelf: "center" }}>
                  <IconButton
                    size="small"
                    onClick={() =>
                      props.handleListReorderClick(
                        "fk_exc_document",
                        "selectedItems"
                      )
                    }
                  >
                    <LowPriorityIcon
                      fontSize="small"
                      color="action"
                      style={{ cursor: "pointer" }}
                    />
                  </IconButton>
                </Grid>
              </Grid>
            </Grid>
          )}
          <Grid item xs={12} container spacing={2}>
            <Grid item xs={12}>
              <Typography
                variant="body1"
                gutterBottom
                style={{
                  verticalAlign: "center",
                  opacity: "0.7",
                  fontWeight: 500,
                  fontSize: `${
                    location &&
                    location.pathname &&
                    location.pathname.includes("view")
                      ? 14
                      : 16
                  }px`,
                }}
              >
                {headerRuleText}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <TreeView
                defaultExpanded={["main", "sub_1", "1_1", "1", "sub_1_1"]}
                defaultCollapseIcon={<MinusSquare />}
                defaultExpandIcon={<PlusSquare />}
                defaultEndIcon={<CloseSquare />}
                onNodeToggle={handleToggle}
                onNodeSelect={handleSelect}
                expanded={expanded}
                selected={selected}
              >
                {rulesConfigurationList &&
                  rulesConfigurationList.map((rulesObject, index) => {
                    return rulesObject &&
                      rulesObject.id &&
                      !rulesObject.operator &&
                      !rulesObject.booleanOperator ? (
                      <Grid
                        item
                        lg={8}
                        md={8}
                        sm={10}
                        xs={12}
                        key={`operator_${index}`}
                      >
                        <OperatorSelect
                          rulesOperatorList={rulesOperatorList}
                          handleSelectedOperator={handleSelectedOperator}
                          value={rulesObject}
                        />
                      </Grid>
                    ) : (
                      rulesObject &&
                        (rulesObject.operator || rulesObject.booleanOperator) &&
                        Object.entries(rulesObject).map((value, index) => {
                          const choosenOperator =
                            value[0] === "booleanOperator" ||
                            value[0] === "operator"
                              ? rulesOperatorList.find(
                                  (item) => item.id === value[1]
                                )
                              : {};

                          return (
                            <Grid item xs={12} key={`rulesOperator_${index}`}>
                              {value[0] === "booleanOperator" ||
                              value[0] === "operator" ? (
                                <Fragment>
                                  {rulesObject.parentId === "1" ? (
                                    <Grid
                                      item
                                      xs={12}
                                      container
                                      justify="space-between"
                                      direction="row"
                                    >
                                      <Grid item lg={7} md={7} sm={10} xs={12}>
                                        <OperatorSelect
                                          value={rulesObject}
                                          rulesOperatorList={rulesOperatorList}
                                          handleSelectedOperator={
                                            handleSelectedOperator
                                          }
                                          choosenOperator={choosenOperator}
                                          fieldsDisabled={
                                            props.fieldsDisabled
                                              ? props.fieldsDisabled
                                              : false
                                          }
                                        />
                                      </Grid>
                                      {value[0] === "booleanOperator" &&
                                        (props.fieldsDisabled === undefined ||
                                          props.fieldsDisabled === false) && (
                                          <Grid
                                            item
                                            lg={3}
                                            md={4}
                                            sm={2}
                                            xs={12}
                                            container
                                            justify="flex-end"
                                            style={{
                                              marginTop: 25,
                                              marginRight: 35,
                                            }}
                                          >
                                            <Grid item>
                                              <Typography
                                                variant="subtitle2"
                                                display={"inline"}
                                                style={{
                                                  marginRight: 10,
                                                  color: "#3f50b5",
                                                  cursor: " pointer",
                                                }}
                                                onClick={() =>
                                                  handleAddClick(rulesObject)
                                                }
                                              >
                                                Add
                                              </Typography>

                                              {rulesObject &&
                                                rulesObject.id &&
                                                rulesObject.id !== 1 &&
                                                rulesObject &&
                                                rulesObject.parentId &&
                                                rulesObject.parentId !==
                                                  "1" && (
                                                  <Typography
                                                    variant="subtitle2"
                                                    display={"inline"}
                                                    style={{
                                                      color: "#3f50b5",
                                                      cursor: " pointer",
                                                    }}
                                                    onClick={() =>
                                                      handleDeleteClick(
                                                        rulesObject
                                                      )
                                                    }
                                                  >
                                                    Delete
                                                  </Typography>
                                                )}
                                            </Grid>
                                          </Grid>
                                        )}
                                    </Grid>
                                  ) : (
                                    <StyledTreeItem
                                      nodeId={`${fieldName}_main`}
                                    >
                                      <Grid item lg={5} md={7} sm={10} xs={12}>
                                        <OperatorSelect
                                          value={rulesObject}
                                          rulesOperatorList={rulesOperatorList}
                                          handleSelectedOperator={
                                            handleSelectedOperator
                                          }
                                          choosenOperator={choosenOperator}
                                        />
                                      </Grid>
                                    </StyledTreeItem>
                                  )}
                                  {value[0] === "operator" &&
                                    chosenDynamicFields(rulesObject)}
                                </Fragment>
                              ) : (
                                value[0] === "statements" &&
                                renderNestedInputs(value[1])
                              )}
                            </Grid>
                          );
                        })
                    );
                  })}
              </TreeView>
            </Grid>
            {/* <Grid item xs={12} style={{ marginTop: 10, marginBottom: 10 }}>
              <Divider />
            </Grid>
            <Grid
              item
              xs={10}
              container
              direction='row'
              justify='space-between'
              alignItems='center'
              spacing={2}
            >
              <Grid item style={{ verticalAlign: 'center' }}>
                {viewName && (
                  <Link
                    onClick={confirmDelete}
                    style={{ textDecoration: 'underline', cursor: 'pointer' }}
                  >
                    {`Delete ${moduleName}`}
                  </Link>
                )}
              </Grid>
              <Grid item>
                <FormButton
                  buttonText='Save'
                  type='submit'
                  disabled={
                    !(
                      rulesConfigurationList &&
                      rulesConfigurationList[0] &&
                      rulesConfigurationList[0].operator
                    ) ||
                    !(
                      rulesConfigurationList &&
                      rulesConfigurationList[0] &&
                      rulesConfigurationList[0].booleanOperator
                    )
                  }
                />
              </Grid>
                </Grid>*/}
          </Grid>
        </Fragment>
      </form>
      <DeleteDialog
        openDialog={openDialog}
        setOpenDialog={setOpenDialog}
        handleConfirm={handleDelete}
      />
      {loading === true && <OverlayLoader openLoader={loading} />}
    </Grid>
  );
}

export default AddEditRules;
//-----------------------------------------------------------------------------------
function OperatorSelect(props) {
  const {
    choosenOperator = {},
    handleSelectedOperator,
    rulesOperatorList,
    value = {},
  } = props;
  return (
    <Grid item lg={5} md={7} sm={10} xs={12}>
      <FormAutocomplete
        id={`operatorsList_${value.level}`}
        manualOption={true}
        placeholder={"Choose Operators"}
        optionList={rulesOperatorList}
        setSelectedData={handleSelectedOperator}
        displayValue={"name"}
        disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
        selectedValue={choosenOperator}
        groupBy={true}
        groupByField={"category"}
        fieldId={value}
        selectInsurer={props.selectInsurer}
      />
    </Grid>
  );
}

function UserSpecifiedValuesPresent(props) {
  const {
    statementValue,
    setRulesConfigurationList,
    type,
    focusFieldId,
    setFocusFieldId,
  } = props;
  const [description, setDescription] = React.useState(
    statementValue && statementValue.description
      ? statementValue.description
      : ""
  );
  const { documentSegregationList = {} } = React.useContext(CacheStateContext);
  const entityNameList = [
    { id: "procedures", name: "Procedures" },
    { id: "diagnoses", name: "Diagnoses" },
    { id: "document", name: "Document" },
    { id: "evidence", name: "Evidence" },
    { id: "tissues", name: "Tissues" },
    { id: "drugs", name: "Drugs" },
  ];
  const numberList = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];

  const handleItemsSelect = (selValue, id, tid) => {
    const value =
      Array.isArray(selValue) === true
        ? selValue.map((item) =>
            typeof item === "string"
              ? item
              : { id: item["id"], name: item[`name`] }
          )
        : selValue[`${id}`].map((item) =>
            typeof item === "string"
              ? item
              : { id: item["id"], name: item[`name`] }
          );

    const updatedValue = statementValue &&
      statementValue && {
        ...statementValue,
        ...{ [`${id}`]: value },
      };

    props.handleUpdateData(updatedValue);
    setTimeout(() => {
      document.getElementById(`${tid}`) &&
        document.getElementById(`${tid}`).focus();
    }, 500);
  };

  const handleNumberOfValuesSelect = (value, fieldValue) => {
    const updatedValue = fieldValue &&
      fieldValue && {
        ...fieldValue,
        ...{ numberOfValues: Number(value) },
      };
    props.handleUpdateData(updatedValue);
  };

  const handleEntityNameSelect = (value, fieldValue) => {
    if (!value) return;
    const updatedValue = fieldValue &&
      fieldValue && {
        ...fieldValue,
        ...{ entityName: value.id },
      };
    props.handleUpdateData(updatedValue);
  };

  const handleDescriptionAdd = (description) => {
    setDescription(description);
  };
  const handleonDescriptionBlur = () => {
    const updatedValue = statementValue &&
      statementValue && {
        ...statementValue,
        ...{
          description: description,
        },
      };
    props.handleUpdateData(updatedValue);
  };
  return (
    <Grid item xs={12} container direction="column" spacing={1}>
      <Grid item xs={12} container direction="row">
        <Grid
          item
          lg={3}
          md={4}
          sm={10}
          xs={12}
          style={{ paddingTop: 10, paddingLeft: 20 }}
        >
          <Typography variant="body2">Number of Values</Typography>
        </Grid>
        <Grid item lg={7} md={6} sm={10} xs={12}>
          <FormAutocomplete
            id={`numberOfValues_${statementValue.parentId}`}
            manualOption={true}
            placeholder={"Choose Number"}
            optionList={numberList}
            setSelectedData={handleNumberOfValuesSelect}
            disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
            selectedValue={
              statementValue && statementValue.numberOfValues
                ? String(statementValue.numberOfValues)
                : ""
            }
            displayValue={"STRINGARRAY"}
            fieldId={statementValue}
            selectInsurer={props.selectInsurer}
          />
        </Grid>
      </Grid>
      <Grid item xs={12} container direction="row">
        <Grid
          item
          lg={3}
          md={4}
          sm={10}
          xs={12}
          style={{ paddingTop: 10, paddingLeft: 20 }}
        >
          <Typography variant="body2">Entity Name</Typography>
        </Grid>
        <Grid item lg={7} md={6} sm={10} xs={12}>
          <FormAutocomplete
            id={`entityName_${statementValue.parentId}`}
            manualOption={true}
            placeholder={"Choose Entity Name"}
            optionList={entityNameList}
            setSelectedData={handleEntityNameSelect}
            displayValue={"name"}
            disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
            selectedValue={
              statementValue && statementValue.entityName
                ? entityNameList.find(
                    (item) => item.id === statementValue.entityName
                  )
                : {}
            }
            fieldId={statementValue}
            selectInsurer={props.selectInsurer}
          />
        </Grid>
      </Grid>

      {statementValue &&
        statementValue.entityName &&
        statementValue.entityName.length > 0 && (
          <Grid item xs={12} container direction="row">
            <Grid
              item
              lg={3}
              md={4}
              sm={10}
              xs={12}
              style={{ paddingTop: 10, paddingLeft: 20 }}
            >
              <Typography variant="body2">Keywords</Typography>
            </Grid>
            <Grid item xs={12} container direction="row">
              <Grid item lg={7} md={6} sm={10} xs={11}>
                <FormMultiSelectCustomFocus
                  id={`${type}_${statementValue.parentId}_valuesToFind`}
                  key={`${type}_${statementValue.parentId}_valuesToFind`}
                  fieldId={`valuesToFind`}
                  setFocusFieldId={setFocusFieldId}
                  focusFieldId={focusFieldId}
                  fieldCustomFocus={"CUSTOMFOCUS"}
                  tid={`valuesToFind`}
                  handleSelect={handleItemsSelect}
                  displayValue="name"
                  placeholder="Choose Keywords"
                  selectInsurer={props.selectInsurer}
                  // selectionLimit={10}
                  // manualFilterField={'id'}
                  //manualFilter={true}
                  returnValue={"ALL"}
                  // override={true}
                  // field={'name'}
                  module={`${
                    statementValue && statementValue.entityName
                      ? statementValue.entityName
                      : ""
                  }`}
                  selectedValue={
                    statementValue && statementValue.valuesToFind
                      ? statementValue.valuesToFind
                      : {}
                  }
                  size={"small"}
                  disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
                />
              </Grid>
              <Grid item style={{ alignSelf: "center" }}>
                <IconButton
                  size="small"
                  disabled={
                    statementValue &&
                    statementValue.valuesToFind &&
                    statementValue.valuesToFind.length <= 1
                  }
                  onClick={() =>
                    props.handleListReorderClick(
                      "valuesToFind",
                      "data",
                      statementValue
                    )
                  }
                >
                  <LowPriorityIcon
                    fontSize="small"
                    color="action"
                    style={{ cursor: "pointer" }}
                  />
                </IconButton>
              </Grid>
            </Grid>
          </Grid>
        )}
      {statementValue && statementValue.entityName !== "document" && (
        <Grid item xs={12} container direction="row">
          <Grid
            item
            lg={3}
            md={4}
            sm={10}
            xs={12}
            style={{ paddingTop: 10, paddingLeft: 20 }}
          >
            <Typography variant="body2">Documents To Include</Typography>
          </Grid>
          <Grid item xs={12} container direction="row">
            <Grid item lg={7} md={6} sm={10} xs={12}>
              <FormMultiSelectCustomFocus
                id={`${type}_${statementValue.parentId}_documentInclusionList`}
                key={`${type}_${statementValue.parentId}_documentInclusionList`}
                fieldId={`documentInclusionList`}
                fieldCustomFocus={"CUSTOMFOCUS"}
                setFocusFieldId={setFocusFieldId}
                focusFieldId={focusFieldId}
                tid={`documentInclusionList`}
                handleSelect={handleItemsSelect}
                displayValue="name"
                placeholder="Choose Document"
                selectionLimit={10}
                module={"document"}
                // manualFilterField={'id'}
                // manualFilter={true}
                returnValue={"ALL"}
                // field={'name'}
                // override={true}
                selectedValue={
                  statementValue && statementValue.documentInclusionList
                    ? statementValue.documentInclusionList
                    : {}
                }
                size={"small"}
                disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
                selectInsurer={props.selectInsurer}
              />
            </Grid>
            <Grid item style={{ alignSelf: "center" }}>
              <IconButton
                size="small"
                disabled={
                  statementValue &&
                  statementValue.documentInclusionList &&
                  statementValue.documentInclusionList.length <= 1
                }
                onClick={() =>
                  props.handleListReorderClick(
                    "documentInclusionList",
                    "data",
                    statementValue
                  )
                }
              >
                <LowPriorityIcon
                  fontSize="small"
                  color="action"
                  style={{ cursor: "pointer" }}
                />
              </IconButton>
            </Grid>
          </Grid>
        </Grid>
      )}
      {statementValue && statementValue.entityName !== "document" && (
        <Grid item xs={12} container direction="row">
          <Grid
            item
            lg={3}
            md={4}
            sm={10}
            xs={12}
            style={{ paddingTop: 10, paddingLeft: 20 }}
          >
            <Typography variant="body2">Documents To Exclude</Typography>{" "}
          </Grid>
          <Grid item xs={12} container direction="row">
            <Grid item lg={7} md={6} sm={10} xs={12}>
              <FormMultiSelectCustomFocus
                id={`${type}_${statementValue.parentId}_documentExclusionList`}
                key={`${type}_${statementValue.parentId}_documentExclusionList`}
                fieldId={`documentExclusionList`}
                fieldCustomFocus={"CUSTOMFOCUS"}
                setFocusFieldId={setFocusFieldId}
                focusFieldId={focusFieldId}
                tid={`documentExclusionList`}
                handleSelect={handleItemsSelect}
                displayValue="name"
                placeholder="Choose Document"
                selectionLimit={10}
                module={"document"}
                size={"small"}
                // manualFilterField={'id'}
                // manualFilter={true}
                returnValue={"ALL"}
                // override={true}
                // field={'name'}
                selectedValue={
                  statementValue && statementValue.documentExclusionList
                    ? statementValue.documentExclusionList
                    : {}
                }
                disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
                selectInsurer={props.selectInsurer}
              />
            </Grid>
            <Grid item style={{ alignSelf: "center" }}>
              <IconButton
                size="small"
                disabled={
                  statementValue &&
                  statementValue.documentExclusionList &&
                  statementValue.documentExclusionList.length <= 1
                }
                onClick={() =>
                  props.handleListReorderClick(
                    "documentExclusionList",
                    "data",
                    statementValue
                  )
                }
              >
                <LowPriorityIcon
                  fontSize="small"
                  color="action"
                  style={{ cursor: "pointer" }}
                />
              </IconButton>
            </Grid>
          </Grid>
        </Grid>
      )}
      <Grid item xs={12} style={{ paddingTop: 10, paddingLeft: 20 }}>
        <Typography variant="body2">Description</Typography>{" "}
      </Grid>
      <Grid item lg={7} md={7} sm={10} xs={12}>
        <FormTextArea
          id={`description_${statementValue.parentId}`}
          placeholder={"Enter Description"}
          setInputValue={handleDescriptionAdd}
          row={3}
          inputValue={description}
          disabled={false}
          handleOnBlur={handleonDescriptionBlur}
        />
      </Grid>
    </Grid>
  );
}

function AllValuesPresent(props) {
  const {
    statementValue,
    setRulesConfigurationList,
    type,
    focusFieldId,
    setFocusFieldId,
  } = props;

  const [entityName, setEntityName] = useState();
  const [valuesToFind, setValuesToFind] = useState();
  const [documentInclusionList, setDocumentInclusionList] = useState();
  const [documentExclusionList, setDocumentExclusionList] = useState();
  const [selectedData, setSelectedData] = useState([]);
  const [description, setDescription] = React.useState(
    statementValue && statementValue.description
      ? statementValue.description
      : ""
  );
  const entityNameList = [
    { id: "procedures", name: "Procedures" },
    { id: "diagnoses", name: "Diagnoses" },
    { id: "document", name: "Document" },
    { id: "evidence", name: "Evidence" },
    { id: "tissues", name: "Tissues" },
    { id: "drugs", name: "Drugs" },
  ];

  const handleItemsSelect = (selValue, id, tid) => {
    const value =
      Array.isArray(selValue) === true
        ? selValue.map((item) =>
            typeof item === "string"
              ? item
              : { id: item["id"], name: item[`name`] }
          )
        : selValue[`${id}`].map((item) =>
            typeof item === "string"
              ? item
              : { id: item["id"], name: item[`name`] }
          );

    const updatedValue = statementValue &&
      statementValue && {
        ...statementValue,
        ...{ [`${id}`]: value },
      };

    props.handleUpdateData(updatedValue);
    setTimeout(() => {
      document.getElementById(`${tid}`) &&
        document.getElementById(`${tid}`).focus();
    }, 500);
  };

  const handleEntityNameSelect = (value, fieldValue) => {
    if (!value) return;
    const updatedValue = fieldValue &&
      fieldValue && {
        ...fieldValue,
        ...{ entityName: value.id },
      };
    props.handleUpdateData(updatedValue);
  };
  const handleDescriptionAdd = (description) => {
    setDescription(description);
  };
  const handleonDescriptionBlur = () => {
    const updatedValue = statementValue &&
      statementValue && {
        ...statementValue,
        ...{
          description: description,
        },
      };
    props.handleUpdateData(updatedValue);
  };

  return (
    <Grid
      item
      xs={12}
      container
      direction="row"
      style={{ marginTop: 5 }}
      spacing={1}
    >
      <Grid item xs={12} container direction="row">
        <Grid
          item
          lg={3}
          md={4}
          sm={10}
          xs={12}
          style={{ paddingTop: 10, paddingLeft: 20 }}
        >
          <Typography variant="body2">Entity Name</Typography>
        </Grid>
        <Grid item lg={7} md={6} sm={10} xs={12}>
          <FormAutocomplete
            id={`entityName_${statementValue.parentId}`}
            manualOption={true}
            placeholder={"Choose Entity Name"}
            optionList={entityNameList}
            setSelectedData={handleEntityNameSelect}
            displayValue={"name"}
            disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
            selectedValue={
              statementValue && statementValue.entityName
                ? entityNameList.find(
                    (item) => item.id === statementValue.entityName
                  )
                : {}
            }
            fieldId={statementValue}
            selectInsurer={props.selectInsurer}
          />
        </Grid>
      </Grid>
      {statementValue &&
        statementValue.entityName &&
        statementValue.entityName.length > 0 && (
          <Grid item xs={12} container direction="row">
            <Grid
              item
              lg={3}
              md={4}
              sm={10}
              xs={12}
              style={{ paddingTop: 10, paddingLeft: 20 }}
            >
              <Typography variant="body2"> Keywords </Typography>
            </Grid>
            <Grid item xs={12} container direction="row">
              <Grid item lg={7} md={6} sm={10} xs={12}>
                <FormMultiSelectCustomFocus
                  id={`${type}_${statementValue.parentId}_valuesToFind`}
                  fieldId={`valuesToFind`}
                  fieldCustomFocus={"CUSTOMFOCUS"}
                  setFocusFieldId={setFocusFieldId}
                  focusFieldId={focusFieldId}
                  tid={`valuesToFind`}
                  handleSelect={handleItemsSelect}
                  displayValue="name"
                  placeholder="Choose Keywords"
                  selectionLimit={10}
                  // manualFilterField={'id'}
                  // manualFilter={true}
                  returnValue={"ALL"}
                  // override={true}
                  // field={'name'}
                  module={`${
                    statementValue && statementValue.entityName
                      ? statementValue.entityName
                      : ""
                  }`}
                  selectedValue={
                    statementValue && statementValue.valuesToFind
                      ? statementValue.valuesToFind
                      : {}
                  }
                  size={"small"}
                  disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
                  selectInsurer={props.selectInsurer}
                />
              </Grid>
              <Grid item style={{ alignSelf: "center" }}>
                <IconButton
                  size="small"
                  disabled={
                    statementValue &&
                    statementValue.valuesToFind &&
                    statementValue.valuesToFind.length <= 1
                  }
                  onClick={() =>
                    props.handleListReorderClick(
                      "valuesToFind",
                      "data",
                      statementValue
                    )
                  }
                >
                  <LowPriorityIcon
                    fontSize="small"
                    color="action"
                    style={{ cursor: "pointer" }}
                  />
                </IconButton>
              </Grid>
            </Grid>
          </Grid>
        )}
      {statementValue && statementValue.entityName !== "document" && (
        <Grid item xs={12} container direction="row">
          <Grid
            item
            lg={3}
            md={4}
            sm={10}
            xs={12}
            style={{ paddingTop: 10, paddingLeft: 20 }}
          >
            <Typography variant="body2">Documents To Include</Typography>
          </Grid>
          <Grid item xs={12} container direction="row">
            <Grid item lg={7} md={6} sm={10} xs={12}>
              <FormMultiSelectCustomFocus
                id={`${type}_${statementValue.parentId}_documentInclusionList`}
                fieldId={"documentInclusionList"}
                fieldCustomFocus={"CUSTOMFOCUS"}
                setFocusFieldId={setFocusFieldId}
                focusFieldId={focusFieldId}
                tid="documentInclusionList"
                handleSelect={handleItemsSelect}
                displayValue="name"
                placeholder="Choose Document"
                selectionLimit={10}
                module={"document"}
                // manualFilterField={'id'}
                // manualFilter={true}
                returnValue={"ALL"}
                // field={'name'}
                // override={true}
                selectedValue={
                  statementValue && statementValue.documentInclusionList
                    ? statementValue.documentInclusionList
                    : {}
                }
                size={"small"}
                disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
                selectInsurer={props.selectInsurer}
              />
            </Grid>
            <Grid item style={{ alignSelf: "center" }}>
              <IconButton
                size="small"
                disabled={
                  statementValue &&
                  statementValue.documentInclusionList &&
                  statementValue.documentInclusionList.length <= 1
                }
                onClick={() =>
                  props.handleListReorderClick(
                    "documentInclusionList",
                    "data",
                    statementValue
                  )
                }
              >
                <LowPriorityIcon
                  fontSize="small"
                  color="action"
                  style={{ cursor: "pointer" }}
                />
              </IconButton>
            </Grid>
          </Grid>
        </Grid>
      )}
      {statementValue && statementValue.entityName !== "document" && (
        <Grid item xs={12} container direction="row">
          <Grid
            item
            lg={3}
            md={4}
            sm={10}
            xs={12}
            style={{ paddingTop: 10, paddingLeft: 20 }}
          >
            <Typography variant="body2">Documents To Exclude</Typography>
          </Grid>
          <Grid item xs={12} container direction="row">
            <Grid item lg={7} md={6} sm={10} xs={12}>
              <FormMultiSelectCustomFocus
                id={`${type}_${statementValue.parentId}_documentExclusionList`}
                fieldId={"documentExclusionList"}
                fieldCustomFocus={"CUSTOMFOCUS"}
                setFocusFieldId={setFocusFieldId}
                focusFieldId={focusFieldId}
                tid="documentExclusionList"
                handleSelect={handleItemsSelect}
                displayValue="name"
                placeholder="Choose Document"
                selectionLimit={10}
                module={"document"}
                size={"small"}
                // manualFilterField={'id'}
                // manualFilter={true}
                returnValue={"ALL"}
                // override={true}
                // field={'name'}
                selectedValue={
                  statementValue && statementValue.documentExclusionList
                    ? statementValue.documentExclusionList
                    : {}
                }
                disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
                selectInsurer={props.selectInsurer}
              />
            </Grid>
            <Grid></Grid>
            <Grid item style={{ alignSelf: "center" }}>
              <IconButton
                size="small"
                disabled={
                  statementValue &&
                  statementValue.documentExclusionList &&
                  statementValue.documentExclusionList.length <= 1
                }
                onClick={() =>
                  props.handleListReorderClick(
                    "documentExclusionList",
                    "data",
                    statementValue
                  )
                }
              >
                <LowPriorityIcon
                  fontSize="small"
                  color="action"
                  style={{ cursor: "pointer" }}
                />
              </IconButton>
            </Grid>
          </Grid>
        </Grid>
      )}
      <Grid item xs={12} style={{ paddingTop: 10, paddingLeft: 20 }}>
        <Typography variant="body2">Description</Typography>{" "}
      </Grid>
      <Grid item lg={7} md={7} sm={10} xs={12}>
        <FormTextArea
          id={`description_${statementValue.parentId}`}
          placeholder={"Enter Description"}
          row={3}
          setInputValue={handleDescriptionAdd}
          inputValue={description}
          disabled={false}
          handleOnBlur={handleonDescriptionBlur}
        />
      </Grid>
    </Grid>
  );
}

function ValueInRange(props) {
  const { statementValue, setRulesConfigurationList, isEditOrCreate } = props;
  const [valueToCompare, setValueToCompare] = useState();
  const [upperLimit, setUpperLimit] = useState(
    statementValue && statementValue.range && statementValue.range[1]
      ? statementValue.range[1]
      : ""
  );
  const [description, setDescription] = React.useState(
    statementValue && statementValue.description
      ? statementValue.description
      : ""
  );
  const [lowerLimit, setLowerLimit] = useState(
    statementValue && statementValue.range && statementValue.range[0]
      ? statementValue.range[0]
      : ""
  );
  const handleItemsSelect = (selValue, id) => {
    const value =
      selValue && selValue.name ? { id: selValue.id, name: selValue.name } : {};

    const updatedValue = statementValue &&
      statementValue && {
        ...statementValue,
        ...{ [`${id}`]: value },
      };

    props.handleUpdateData(updatedValue);
  };
  const handleDescriptionAdd = (description) => {
    setDescription(description);
  };
  const handleonDescriptionBlur = () => {
    const updatedValue = statementValue &&
      statementValue && {
        ...statementValue,
        ...{
          description: description,
        },
      };
    props.handleUpdateData(updatedValue);
  };
  return (
    <Grid item lg={5} md={7} sm={10} xs={12} style={{ marginBottom: 20 }}>
      {isEditOrCreate === true && (
        <Typography variant="body1" gutterBottom>
          Choose values from clinical attributes
        </Typography>
      )}
      <FormAutocomplete
        id="valueToCompare"
        module="clinicalAttribute"
        placeholder="Choose Clinical Attributes"
        setSelectedData={handleItemsSelect}
        displayValue="name"
        //disabled={false}
        selectedValue={
          statementValue && statementValue.valueToCompare
            ? statementValue.valueToCompare
            : {}
        }
        disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
        fieldId={"valueToCompare"}
        selectInsurer={props.selectInsurer}
      />
      <DisplayNumberComponent
        lowerLimit={lowerLimit}
        upperLimit={upperLimit}
        setLowerLimit={setLowerLimit}
        setUpperLimit={setUpperLimit}
        statementValue={statementValue}
        handleUpdateData={props.handleUpdateData}
        fieldsDisabled={props.fieldsDisabled ? props.fieldsDisabled : false}
      />
      <Grid item xs={12} style={{ paddingTop: 10, paddingLeft: 20 }}>
        <Typography variant="body2">Description</Typography>{" "}
      </Grid>
      <Grid item xs={12}>
        <FormTextArea
          id={`description_${statementValue.parentId}`}
          placeholder={"Enter Description"}
          row={3}
          setInputValue={handleDescriptionAdd}
          inputValue={description}
          disabled={false}
          handleOnBlur={handleonDescriptionBlur}
        />
      </Grid>
    </Grid>
  );
}
function DisplayNumberComponent(props) {
  const {
    lowerLimit,
    upperLimit,
    setLowerLimit,
    setUpperLimit,
    statementValue,
  } = props;
  // const classes = Style();

  const handleSetLowerLimit = (lLimit) => {
    setLowerLimit(lLimit);
  };

  const handlelowerLimitSaveOnBlur = (lLimit) => {
    updateJsonData(lLimit);
  };
  const handleupperLimitSaveOnBlur = (uLimit) => {
    updateJsonData(null, uLimit);
  };
  const handleSetUpperLimit = (uLimit) => {
    setUpperLimit(uLimit);
  };

  const updateJsonData = (lowerLimit, upperLimit) => {
    let range = statementValue && statementValue.range;
    const regex = new RegExp(/^[0-9]*$/);

    const lLimit =
      lowerLimit === undefined || lowerLimit === null
        ? range[0] && range[0] !== null
          ? Number(range[0])
          : null
        : isNaN(parseInt(lowerLimit)) === false
        ? Number(lowerLimit)
        : null;
    const uLimit =
      upperLimit === undefined
        ? range[1] && range[1] !== null
          ? Number(range[1])
          : null
        : isNaN(parseInt(upperLimit)) === false
        ? Number(upperLimit)
        : null;
    const updatedValue = statementValue && {
      ...statementValue,
      ...{
        range: [lLimit, uLimit],
      },
    };
    props.handleUpdateData(updatedValue);
  };
  return (
    <Grid item xs container direction="row" spacing={1}>
      <Grid item xs={6}>
        <Typography
          variant="body2"
          //className={classes.textFormatHeader}
          gutterBottom
          style={{ marginLeft: 5 }}
        >
          Lower Limit
        </Typography>
        <FormTextField
          id={`lowerLimit_${statementValue.parentId}`}
          placeholder="Enter Number"
          inputValue={lowerLimit}
          setInputValue={handleSetLowerLimit}
          handleBlur={handlelowerLimitSaveOnBlur}
          disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
        />
      </Grid>
      <Grid item xs={6}>
        <Typography
          variant="body2"
          // className={classes.textFormatHeader}
          gutterBottom
          style={{ marginLeft: 5 }}
        >
          Upper Limit
        </Typography>
        <FormTextField
          id={`upperLimit_${statementValue.parentId}`}
          placeholder="Enter Number"
          inputValue={upperLimit}
          handleBlur={handleupperLimitSaveOnBlur}
          setInputValue={handleSetUpperLimit}
          disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
        />
      </Grid>
    </Grid>
  );
}

function ValueEqualTo(props) {
  const { statementValue, setRulesConfigurationList, isEditOrCreate } = props;
  const [valueToCompare, setValueToCompare] = useState();
  const [value, setValue] = useState(
    statementValue ? statementValue.value : ""
  );
  return (
    <ValueFields
      valueToCompare={valueToCompare}
      setValueToCompare={setValueToCompare}
      value={value}
      setValue={setValue}
      statementValue={statementValue}
      handleUpdateData={props.handleUpdateData}
      fieldsDisabled={props.fieldsDisabled ? props.fieldsDisabled : false}
      isEditOrCreate={isEditOrCreate}
    />
  );
}
function ValueNotEqualTo(props) {
  const { statementValue, setRulesConfigurationList, isEditOrCreate } = props;
  const [valueToCompare, setValueToCompare] = useState();
  const [value, setValue] = useState(
    statementValue ? statementValue.value : ""
  );
  return (
    <ValueFields
      valueToCompare={valueToCompare}
      setValueToCompare={setValueToCompare}
      value={value}
      setValue={setValue}
      statementValue={statementValue}
      handleUpdateData={props.handleUpdateData}
      fieldsDisabled={props.fieldsDisabled ? props.fieldsDisabled : false}
      isEditOrCreate={isEditOrCreate}
    />
  );
}
function ValueGreaterThan(props) {
  const { statementValue, setRulesConfigurationList, isEditOrCreate } = props;
  const [valueToCompare, setValueToCompare] = useState();
  const [value, setValue] = useState(
    statementValue ? statementValue.value : ""
  );
  return (
    <ValueFields
      valueToCompare={valueToCompare}
      setValueToCompare={setValueToCompare}
      value={value}
      setValue={setValue}
      statementValue={statementValue}
      handleUpdateData={props.handleUpdateData}
      fieldsDisabled={props.fieldsDisabled ? props.fieldsDisabled : false}
      isEditOrCreate={isEditOrCreate}
    />
  );
}

function ValueGreaterThanEqualTo(props) {
  const { statementValue, setRulesConfigurationList, isEditOrCreate } = props;
  const [valueToCompare, setValueToCompare] = useState();
  const [value, setValue] = useState(
    statementValue ? statementValue.value : ""
  );
  return (
    <ValueFields
      valueToCompare={valueToCompare}
      setValueToCompare={setValueToCompare}
      value={value}
      setValue={setValue}
      statementValue={statementValue}
      handleUpdateData={props.handleUpdateData}
      fieldsDisabled={props.fieldsDisabled ? props.fieldsDisabled : false}
      isEditOrCreate={isEditOrCreate}
    />
  );
}

function ValueLessThan(props) {
  const { statementValue, setRulesConfigurationList, isEditOrCreate } = props;
  const [valueToCompare, setValueToCompare] = useState();
  const [value, setValue] = useState(
    statementValue ? statementValue.value : ""
  );

  return (
    <ValueFields
      valueToCompare={valueToCompare}
      setValueToCompare={setValueToCompare}
      value={value}
      setValue={setValue}
      statementValue={statementValue}
      handleUpdateData={props.handleUpdateData}
      fieldsDisabled={props.fieldsDisabled ? props.fieldsDisabled : false}
      isEditOrCreate={isEditOrCreate}
    />
  );
}

function ValueLessThanEqualTo(props) {
  const { statementValue, setRulesConfigurationList, isEditOrCreate } = props;
  const [valueToCompare, setValueToCompare] = useState();
  const [value, setValue] = useState(
    statementValue ? statementValue.value : ""
  );

  return (
    <ValueFields
      valueToCompare={valueToCompare}
      setValueToCompare={setValueToCompare}
      value={value}
      setValue={setValue}
      statementValue={statementValue}
      handleUpdateData={props.handleUpdateData}
      fieldsDisabled={props.fieldsDisabled ? props.fieldsDisabled : false}
      isEditOrCreate={isEditOrCreate}
    />
  );
}
function ValueFields(props) {
  const {
    valueToCompare,
    setValueToCompare,
    value,
    setValue,
    statementValue,
    isEditOrCreate,
  } = props;
  const [description, setDescription] = React.useState(
    statementValue && statementValue.description
      ? statementValue.description
      : ""
  );
  const handleItemSaveOnBlur = (valueData) => {
    const regex = new RegExp(/^[+-]?((\.\d+)|(\d+(\.\d+)?))$/);
    const validNumber = String(valueData).match(regex);
    const updatedValue = statementValue &&
      statementValue && {
        ...statementValue,
        ...{
          value: validNumber ? Number(valueData) : "",
        },
      };
    props.handleUpdateData(updatedValue);
  };

  const handleItemsSelect = (selValue, id) => {
    const itemValue =
      selValue && selValue.name ? { id: selValue.id, name: selValue.name } : {};

    const updatedValue = statementValue &&
      statementValue && {
        ...statementValue,
        ...{ [`${id}`]: itemValue },
      };

    props.handleUpdateData(updatedValue);
  };
  const handleTextValue = (valueData) => {
    setValue(valueData);
  };
  const handleDescriptionAdd = (description) => {
    setDescription(description);
  };
  const handleonDescriptionBlur = () => {
    const updatedValue = statementValue &&
      statementValue && {
        ...statementValue,
        ...{
          description: description,
        },
      };
    props.handleUpdateData(updatedValue);
  };
  return (
    <Grid
      item
      lg={5}
      md={7}
      sm={10}
      xs={12}
      style={{ marginBottom: 20 }}
      key={`statementValue${statementValue.parentId}`}
    >
      {isEditOrCreate === true && (
        <Typography variant="body1" gutterBottom>
          Choose values from clinical attributes
        </Typography>
      )}
      <FormAutocomplete
        id="valueToCompare"
        module="clinicalAttribute"
        placeholder="Choose Clinical Attributes"
        setSelectedData={handleItemsSelect}
        displayValue="name"
        //disabled={false}
        selectedValue={
          statementValue && statementValue.valueToCompare
            ? statementValue.valueToCompare
            : {}
        }
        disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
        fieldId={"valueToCompare"}
        selectInsurer={props.selectInsurer}
      />

      <FormTextField
        id={`value_${statementValue.parentId}`}
        placeholder="Enter value"
        inputValue={value}
        setInputValue={handleTextValue}
        handleBlur={handleItemSaveOnBlur}
        autoFocus={true}
        required={true}
        label="Value"
        disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
      />
      <Grid item xs={12} style={{ paddingTop: 10, paddingLeft: 20 }}>
        <Typography variant="body2">Description</Typography>{" "}
      </Grid>
      <Grid item xs={12}>
        <FormTextArea
          id={`description_${statementValue.parentId}`}
          placeholder={"Enter Description"}
          row={3}
          setInputValue={handleDescriptionAdd}
          inputValue={description}
          disabled={false}
          handleOnBlur={handleonDescriptionBlur}
        />
      </Grid>
    </Grid>
  );
}

function ValueIn(props) {
  const { statementValue, isEditOrCreate } = props;
  const [value, setValue] = useState(
    statementValue && statementValue.value ? statementValue.value : ""
  );
  const [description, setDescription] = React.useState(
    statementValue && statementValue.description
      ? statementValue.description
      : ""
  );
  const handleItemsSelect = (selValue, id) => {
    const value =
      selValue && selValue.name ? { id: selValue.id, name: selValue.name } : {};

    const updatedValue = statementValue &&
      statementValue && {
        ...statementValue,
        ...{ [`${id}`]: value },
      };

    props.handleUpdateData(updatedValue);
  };

  const handleonBlur = () => {
    const splitValue = value.split(",").map((item) => item.trim());
    const finalValue = splitValue.filter((item) => item.length > 0);
    const updatedValue = statementValue &&
      statementValue && {
        ...statementValue,
        ...{
          value: finalValue,
        },
      };
    props.handleUpdateData(updatedValue);
  };

  const handleValueAdd = (valueData) => {
    setValue(valueData);
  };
  const handleDescriptionAdd = (description) => {
    setDescription(description);
  };
  const handleonDescriptionBlur = () => {
    const updatedValue = statementValue &&
      statementValue && {
        ...statementValue,
        ...{
          description: description,
        },
      };
    props.handleUpdateData(updatedValue);
  };
  return (
    <Grid
      item
      lg={5}
      md={7}
      sm={10}
      xs={12}
      style={{ marginBottom: 20 }}
      key={`statementValueIn${statementValue.parentId}`}
    >
      {isEditOrCreate === true && (
        <Typography variant="body1" gutterBottom>
          Choose values from clinical attributes
        </Typography>
      )}
      <FormAutocomplete
        id="valueToCompare"
        module="clinicalAttribute"
        placeholder="Choose Clinical Attributes"
        setSelectedData={handleItemsSelect}
        displayValue="name"
        //disabled={false}
        selectedValue={
          statementValue && statementValue.valueToCompare
            ? statementValue.valueToCompare
            : {}
        }
        disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
        fieldId={"valueToCompare"}
        selectInsurer={props.selectInsurer}
      />

      <FormTextArea
        id={`valueIn_${statementValue.parentId}`}
        placeholder={"Enter Values"}
        setInputValue={handleValueAdd}
        inputValue={value}
        disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
        handleOnBlur={handleonBlur}
      />
      <Typography variant="caption">*Use commas to separate values</Typography>
      <Grid item xs={12} style={{ paddingTop: 10, paddingLeft: 20 }}>
        <Typography variant="body2">Description</Typography>{" "}
      </Grid>
      <Grid xs={12}>
        <FormTextArea
          id={`description_${statementValue.parentId}`}
          placeholder={"Enter Description"}
          row={3}
          setInputValue={handleDescriptionAdd}
          inputValue={description}
          disabled={false}
          handleOnBlur={handleonDescriptionBlur}
        />
      </Grid>
    </Grid>
  );
}
function ValueNotIn(props) {
  const { statementValue, isEditOrCreate } = props;
  const [value, setValue] = useState(
    statementValue && statementValue.value ? statementValue.value : ""
  );
  const [description, setDescription] = React.useState(
    statementValue && statementValue.description
      ? statementValue.description
      : ""
  );
  const handleItemsSelect = (selValue, id) => {
    const value =
      selValue && selValue.name ? { id: selValue.id, name: selValue.name } : {};

    const updatedValue = statementValue &&
      statementValue && {
        ...statementValue,
        ...{ [`${id}`]: value },
      };

    props.handleUpdateData(updatedValue);
  };

  const handleonBlur = () => {
    const splitValue = value.split(",").map((item) => item.trim());
    const finalValue = splitValue.filter((item) => item.length > 0);
    const updatedValue = statementValue &&
      statementValue && {
        ...statementValue,
        ...{
          value: finalValue,
        },
      };
    props.handleUpdateData(updatedValue);
  };

  const handleValueAdd = (valueData) => {
    setValue(valueData);
  };
  const handleDescriptionAdd = (description) => {
    setDescription(description);
  };
  const handleonDescriptionBlur = () => {
    const updatedValue = statementValue &&
      statementValue && {
        ...statementValue,
        ...{
          description: description,
        },
      };
    props.handleUpdateData(updatedValue);
  };
  return (
    <Grid
      item
      lg={5}
      md={7}
      sm={10}
      xs={12}
      style={{ marginBottom: 20 }}
      key={`statementValueNotIn${statementValue.parentId}`}
    >
      {isEditOrCreate === true && (
        <Typography variant="body1" gutterBottom>
          Choose values from clinical attributes
        </Typography>
      )}
      <FormAutocomplete
        id="valueToCompare"
        module="clinicalAttribute"
        placeholder="Choose Clinical Attributes"
        setSelectedData={handleItemsSelect}
        displayValue="name"
        //disabled={false}
        selectedValue={
          statementValue && statementValue.valueToCompare
            ? statementValue.valueToCompare
            : {}
        }
        disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
        fieldId={"valueToCompare"}
        selectInsurer={props.selectInsurer}
      />

      <FormTextArea
        id={`valueNotIn_${statementValue.parentId}`}
        placeholder={"Enter Values"}
        setInputValue={handleValueAdd}
        inputValue={value}
        disabled={props.fieldsDisabled ? props.fieldsDisabled : false}
        handleOnBlur={handleonBlur}
      />
      <Typography variant="caption">*Use commas to separate values</Typography>
      <Grid item xs={12} style={{ paddingTop: 10, paddingLeft: 20 }}>
        <Typography variant="body2">Description</Typography>{" "}
      </Grid>
      <Grid xs={12}>
        <FormTextArea
          id={`description_${statementValue.parentId}`}
          placeholder={"Enter Description"}
          row={3}
          setInputValue={handleDescriptionAdd}
          inputValue={description}
          disabled={false}
          handleOnBlur={handleonDescriptionBlur}
        />
      </Grid>
    </Grid>
  );
}
