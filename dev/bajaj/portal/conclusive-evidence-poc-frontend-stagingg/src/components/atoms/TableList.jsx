import React, { useEffect, Fragment, useState } from "react";
import MaterialTable, { MTableToolbar } from "material-table";
import { FaRegFileExcel } from "react-icons/fa";

import Moment from "moment";
import { Grid } from "@material-ui/core";
import useApiFetch from "../../hooks/useApiFetch";
import { useHistory, useLocation } from "react-router-dom";
import { SmallLightTooltip } from "../atoms/CustomComponents/ToolTipLight";
import FormMenu from "../atoms/FormComponents/FormMenu";
import FormDialog from "../atoms/FormComponents/FormDialog";
import DeleteDialog from "./CustomComponents/DeleteDialog";
import {
  CacheDispatchContext,
  CacheStateContext,
} from "../../context/cache-context";
import {
  Checkbox,
  Typography,
  CircularProgress,
  IconButton,
} from "@material-ui/core";
import { fade } from "@material-ui/core/styles/colorManipulator";
import FilterClaim from "../claim/FilterClaim";
import { AuthContext } from "../../context/auth-context";
import { ThemeProvider } from "@material-ui/core/styles";
import { colorTheme } from "./style";
import ProcedureFilter from "../procedures/procedureMapping/ProcedureFilter";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { get } from "lodash";
import SelectInsurer from "./CustomComponents/SelectInsurer";
import Loading from "./CustomComponents/Loading";
import InfoIcon from "@mui/icons-material/Info";
var Config = require("../../config");

function TableList(props) {
  const history = useHistory();
  const auth = React.useContext(AuthContext);
  const { state } = useLocation();
  const location = useLocation().search;
  const getbatchId = new URLSearchParams(location).get("batchId");
  const getAdjType = new URLSearchParams(location).get("adjType");
  const getBatchName = new URLSearchParams(location).get("batchName");
  const getorg = new URLSearchParams(location).get("org");

  const {
    header = null,
    filterData = [],
    enableSearch = false,
    enableFilter = false,
    enableBatchFetch,
    searchQuery = null,
    currentModule = "",
    batchFilter = {},
    refresh = false,
    showAnnotations = false,
  } = React.useContext(CacheStateContext);
  const [pageSize, setPageSize] = React.useState(25);
  const [newModule, setNewModule] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [tableData, setTableData] = React.useState([{ inital: true }]);
  const [fetchError, setFetchError] = React.useState("");
  const [totalCount, setTotalCount] = React.useState(0);
  const [openDialog, setOpenDialog] = useState(false);
  const [chosenAction, setChosenAction] = useState("");
  const [claimsRerunCount, setClaimsRerunCount] = useState(0);
  const [selectInsurer, setSelectInsurer] = useState("vitraya");
  const [procedureCount, setProcedureCount] = useState(0);
  const [openTable, setOpenTable] = useState(false);
  const tableRef = React.useRef();
  const cacheDispatch = React.useContext(CacheDispatchContext);
  const apiFetch = useApiFetch();
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState("");
  const [editData, setEditData] = useState([]);
  const [editDialog, setEditDialog] = useState(false);
  const [infoDialog, setInfoDialog] = useState(false);
  const [infoData, setInfoData] = useState("");

  function capitalize(s) {
    return s[0].toUpperCase() + s.slice(1);
  }

  let tableColumns = {
    claims: [
      { field: "referenceClaimId", title: "Case No.", filtering: false },
      {
        field: "caseType",
        title: "Case Type",
        filtering: false,
        render: (rowData) =>
          rowData && rowData.caseType !== undefined
            ? rowData.caseType
            : rowData.case_type,
      },
      { field: "patientName", title: "Patient Name", filtering: false },

      {
        field: "procedureCodes",
        title: "Procedure Code",
        filtering: false,
        render: (rowData) =>
          rowData &&
          rowData.procedureCodes &&
          rowData.procedureCodes.join(", "),
      },
      { field: "hospitalCode", title: "Hospital Code", filtering: false },
      ...(auth.state.organization === "vitraya"
        ? [
          {
            field: "annotated",
            title: "Annotation",
            render: (rowData) =>
              rowData && rowData.annotated && rowData.annotated === true
                ? "Done"
                : "Not Done",
          },
          {
            field: "adjudicationDetails.procedures",
            title: "Procedures Found",
            filtering: false,
            render: (rowData) =>
              rowData.adjudicationDetails &&
              fetchRelevantAdjudicationData(
                rowData.adjudicationDetails,
                "procedures"
              ).join(", "),
          },
          {
            field: "adjudicationDetails.diagnoses",
            title: "Diagnosis Found",
            filtering: false,
            render: (rowData) =>
              rowData.adjudicationDetails &&
              fetchRelevantAdjudicationData(
                rowData.adjudicationDetails,
                "diagnoses"
              ).join(", "),
          },
          {
            field: "adjudicationDetails.evidence",
            title: "Evidence Found",
            filtering: false,
            render: (rowData) =>
              rowData.adjudicationDetails &&
              fetchRelevantAdjudicationData(
                rowData.adjudicationDetails,
                "evidence"
              ).join(", "),
          },
          {
            field: "adjudicationDetails.document",
            title: "Documents Found",
            filtering: false,
            render: (rowData) =>
              rowData.adjudicationDetails &&
              fetchRelevantAdjudicationData(
                rowData.adjudicationDetails,
                "document"
              ).join(", "),
          },
        ]
        : ""),
      {
        field: "adjudicationResult",
        title: " Verification Result",
        filtering: false,
        render: (rowData) => {
          return rowData.adjudicationResult === "ACCEPTED"
            ? "Clinical Verification Pass"
            : rowData.adjudicationResult === "REJECTED"
              ? "Clinical Verification Fail"
              : rowData.adjudicationResult === "QUERY"
                ? `Clinical Verification Fail- ${rowData.adjudicationReason || "Required Document not found"
                }`
                : rowData.adjudicationResult === "SUSPENDED"
                  ? "Clinical Verification Fail- Case record not found"
                  : rowData.adjudicationResult;
        },
      },
      {
        field: 'date',
        title: 'Date',
        filtering: false,

        render: (rowData) => Moment(new Date(rowData.lastModifiedOn)).format(
          'YYYY-MM-DD'
        ),
      },
    ],
    procedures: [
      { field: "id", title: "Procedure ID", filtering: false },
      {
        field: "procedure_code",
        title: "Procedure Code",
        render: (rowData) => {
          return (
            rowData.procedure_code &&
            highlightText(rowData.procedure_code, "procedure_code")
          );
        },
      },
      {
        field: "name",
        title: "Procedure Name",
        render: (rowData) => {
          return rowData.name && highlightText(rowData.name, "name");
        },
      },
      {
        field: "procedure_group",
        title: "ProcedureGroup",
        render: (rowData) =>
          rowData.procedure_group &&
          highlightText(rowData.procedure_group.name, "procedure_group"),
      },
      {
        feild: "snomedct_code",
        title: "SNOMED CODE",
        render: (rowData) =>
          rowData.snomedct_code &&
          highlightText(rowData.snomedct_code, "snomedct_code"),
      },
    ],
    procedureQuestions: [
      {
        feild: "question",
        title: "Question",
        render: (rowData) =>
          rowData.question && highlightText(rowData.question, "question"),
      },
      // {
      //   feild:'entityType',
      //   title:'Entity Type',
      //   render: (rowData) =>
      //     rowData.entityType &&
      //     highlightText(rowData.entityType.charAt(0).toUpperCase() + rowData.entityType.slice(1), 'entityType'),
      // },
      // {
      //   feild:'questionType',
      //   title:'Question Type',
      //   render: (rowData) =>
      //     rowData.questionType &&
      //     highlightText(rowData.questionType, 'questionType'),
      // },
      // {
      //   feild:'answer',
      //   title:'Possible Answer',
      //   render: (rowData)=>
      //   rowData.answer &&
      //   <ol>
      //     {
      //       rowData.answer.map(item =>(
      //         <li> {item}</li>
      //       ))
      //     }
      //   </ol>
      // },
      {
        feild: "procedure_name",
        title: "Procedure Name",
        render: (rowData) =>
          rowData.procedure_name &&
          highlightText(rowData.procedure_name, "procedure_name"),
      },
    ],
    rules: [
      {
        field: "procedures.procedure_code",
        title: "Procedure Code",
        render: (rowData) =>
          rowData.procedures &&
          rowData.procedures.procedure_code &&
          highlightText(
            rowData.procedures.procedure_code.includes("_preauth")
              ? rowData.procedures.procedure_code.replace("_preauth", " ")
              : rowData.procedures.procedure_code,
            "procedures.procedure_code"
          ),
      },

      {
        field: "procedures",
        title: "Procedure ",
        render: (rowData) =>
          rowData.procedures &&
          highlightText(rowData.procedures.name, "procedures"),
      },
      {
        field: "diagnosisList",
        title: "Diagnoses ",
        render: (rowData) =>
          rowData.diagnosisList &&
          highlightText(
            rowData.diagnosisList.map((data) => data.name).join(", "),
            "diagnosisList"
          ),
      },

      {
        field: "document",
        title: "Documents ",
        render: (rowData) =>
          rowData.document &&
          highlightText(
            rowData.document.map((data) => capitalize(data.name)).join(", "),
            "document"
          ),
      },

      // {
      //   field: 'clinicalAttributeKeywordList',
      //   title: 'Clinical Attributes ',
      //   render: (rowData) =>
      //     rowData.clinicalAttributeKeywordList &&
      //     highlightText(
      //       rowData.clinicalAttributeKeywordList
      //         .map((data) => data.name)
      //         .join(', '),
      //       'clinicalAttributeKeywordList'
      //     ),
      // },
    ],
    procedureGroup: [
      { field: "id", title: "Procedure Group ID", filtering: false },
      {
        field: "name",
        title: "Group Name",
        render: (rowData) =>
          rowData && rowData.name && highlightText(rowData.name, "name"),
      },
      {
        field: "alias",
        title: "Group Alias",
        render: (rowData) =>
          rowData &&
          rowData.alias &&
          highlightText(rowData.alias.join(", "), "alias"),
      },
    ],
    diagnoses: [
      { field: "id", title: "Diagnosis ID", filtering: false },
      {
        field: "name",
        title: "Diagnosis Keyword",
        render: (rowData) =>
          rowData && rowData.name && highlightText(rowData.name, "name"),
      },
      {
        field: "alias",
        title: "Diagnosis alias",
        render: (rowData) =>
          rowData &&
          rowData.alias &&
          highlightText(rowData.alias.join(", "), "alias"),
      },
      {
        field: "ICD_code",
        title: "ICD code",
        render: (rowData) =>
          rowData &&
          rowData.ICD_code &&
          highlightText(rowData.ICD_code, "ICD_code"),
      },
    ],
    tissues: [
      { field: "id", title: "Tissues ID", filtering: false },
      {
        field: "name",
        title: "Tissues Keyword",
        render: (rowData) =>
          rowData && rowData.name && highlightText(rowData.name, "name"),
      },
      {
        field: "alias",
        title: "Tissues alias",
        render: (rowData) =>
          rowData &&
          rowData.alias &&
          highlightText(rowData.alias.join(", "), "alias"),
      },
    ],
    drugs: [
      { field: "id", title: "Drugs ID", filtering: false },
      {
        field: "name",
        title: "Drugs Keyword",
        render: (rowData) =>
          rowData && rowData.name && highlightText(rowData.name, "name"),
      },
      {
        field: "alias",
        title: "Drugs alias",
        render: (rowData) =>
          rowData &&
          rowData.alias &&
          highlightText(rowData.alias.join(", "), "alias"),
      },
    ],
    document: [
      { field: "id", title: "Document ID", filtering: false },
      {
        field: "name",
        title: "Document Keyword",
        render: (rowData) =>
          rowData && rowData.name && highlightText(rowData.name, "name"),
      },
      {
        field: "alias",
        title: "Document alias",
        render: (rowData) =>
          rowData &&
          rowData.alias &&
          highlightText(rowData.alias.join(", "), "alias"),
      },
    ],
    evidence: [
      { field: "id", title: "Evidence ID", filtering: false },
      {
        field: "name",
        title: "Evidence Keyword",
        render: (rowData) =>
          rowData && rowData.name && highlightText(rowData.name, "name"),
      },
      {
        field: "alias",
        title: "Evidence alias",
        render: (rowData) =>
          rowData &&
          rowData.alias &&
          highlightText(rowData.alias.join(", "), "alias"),
      },
    ],
    hospitals: [
      { field: "id", title: "Hospital ID", filtering: false },
      {
        field: "name",
        title: "Hospital Name",
        render: (rowData) =>
          rowData && rowData.name && highlightText(rowData.name, "name"),
      },
      {
        field: "hospital_code",
        title: "Hospital Code",
        render: (rowData) =>
          rowData &&
          rowData.hospital_code &&
          highlightText(rowData.hospital_code, "hospital_code"),
      },
    ],
    docgroups: [
      { field: "id", title: "Document Segregation ID", filtering: false },
      {
        field: "docgroup_id",
        title: "Document Name",
        render: (rowData) =>
          rowData &&
          rowData.docgroup_id &&
          highlightText(
            rowData.docgroup_id.map((dData) => dData.name).join(", "),
            "docgroup_id"
          ),
      },
      {
        field: "docgroups.hospitals",
        title: "Hospital Code",
        render: (rowData) =>
          rowData &&
          rowData.hospital_id &&
          highlightText(
            rowData.hospital_id.map((hData) => hData.hospital_code).join(", "),
            "docgroups.hospitals"
          ),
      },
    ],
    clinicalAttribute: [
      { field: "id", title: "Clinical Attribute ID", filtering: false },
      {
        field: "name",
        title: "Name",
        render: (rowData) =>
          rowData && rowData.name && highlightText(rowData.name, "name"),
      },
      {
        field: "alias",
        title: "Alias",
        render: (rowData) =>
          rowData &&
          rowData.alias &&
          highlightText(rowData.alias.join(", "), "alias"),
      },
      {
        field: "value_type",
        title: "Value Type",
        render: (rowData) =>
          rowData &&
          rowData.value_type &&
          highlightText(rowData.value_type, "value_type"),
      },
      {
        field: "tabular",
        title: "Tabular",
        filtering: false,
      },
      {
        field: "distributed_attribute_value",
        title: "Distributed Attribute Value",
        filtering: false,
      },
      {
        field: "fk_clinical_unit",
        title: "Test Unit",
        render: (rowData) =>
          rowData &&
          rowData.fk_clinical_unit &&
          highlightText(
            rowData.fk_clinical_unit.map((unit) => unit.name).join(" ,"),
            "fk_clinical_unit"
          ),
      },
    ],
    clinicalUnit: [
      { field: "id", title: "Test Unit ID", filtering: false },
      {
        field: "name",
        title: "Test Unit Name",
        render: (rowData) =>
          rowData && rowData.name && highlightText(rowData.name, "name"),
      },
      {
        field: "alias.keyword",
        title: "Alias Keyword",
        render: (rowData) =>
          rowData &&
          rowData.alias &&
          highlightText(
            rowData.alias.map((alias) => alias.keyword).join(", "),
            "alias.keyword"
          ),
      },
      {
        field: "alias.conversion_unit",
        title: "Conversion Unit",
        render: (rowData) =>
          rowData &&
          rowData.alias &&
          highlightText(
            rowData.alias.map((alias) => alias.conversion_unit).join(", "),
            "alias.conversion_unit"
          ),
      },
    ],
    annotation: [
      { field: "reference_claim_id", title: "Case ID", filtering: false },
      { field: "claim_id", title: "Claim ID", filtering: false },
      { field: "procedure_name", title: "Procedure name", filtering: false },
      { field: "caseType", title: "Case Type", filtering: false },
      {
        field: "verification_result",
        title: "Verification Result",
        filtering: false,
      },
      { field: "expected_result", title: "Excepted Result", filtering: false },
      { field: "username", title: "Analyst", filtering: false },
      {
        field: "annotated_on",
        title: "Date",
        filtering: false,
        render: (rowData) =>
          rowData &&
          rowData.annotated_on && (
            <p>
              {rowData.annotated_on.slice(0, 10).split("-").reverse().join("-")}
            </p>
          ),
      },
    ],
  };

  const {
    selectedId,
    selectedHeaderText,
    setRerunList,
    loadFromParent = false,
    batchId,
    selectInsurerClaims,
  } = props;

  //Refreshes Table when menu is selected and clears search text when new menu is selected
  useEffect(() => {
    tableRef && tableRef.current && tableRef.current.onQueryChange();
    return () => {
      cacheDispatch({ type: "SET_ENABLE_SEARCH", payload: false });
    };
  }, [header]);

  //Note- Not needed if field level filter is removed
  useEffect(() => {
    if (
      selectedId !== "claims" &&
      // selectedId !== 'procedureQuestions'&&
      (currentModule !== selectedId || newModule === "")
    ) {
      if (enableFilter === true) {
        setLoading(true);
        apiFetch(
          selectedId === "rules"
            ? `/${selectedId}?getall&org=${selectInsurer}`
            : `/${selectedId}?getall`
        )
          .then((data) => {
            const responseData =
              selectedId === "hospitals" ? data.results : data;
            cacheDispatch({ type: "SET_FILTER_DATA", payload: responseData });
            cacheDispatch({ type: "SET_CURRENT_MODULE", payload: selectedId });
            cacheDispatch({ type: "SET_SEARCH_QUERY", payload: null });
          })
          .catch((e) => console.log(e));
      }
    }
  }, [enableFilter]);
  //----------------------

  useEffect(() => {
    filterData[0] && filterData[0] !== "initial" && setLoading(false);
  }, [filterData]);

  //Refresh Table if searchQuery is updated
  useEffect(() => {
    setLoading(true);
    tableRef && tableRef.current && tableRef.current.onQueryChange();
  }, [
    searchQuery,
    batchFilter,
    enableBatchFetch,
    selectInsurer,
    selectInsurerClaims,
    refresh,
  ]);

  let columns = tableColumns[selectedId];
  useEffect(() => {
    apiFetch("/procedures/count")
      .then((data) => setProcedureCount(data))
      .catch((error) => console.error);
  }, [selectedId === "procedures"]);

  function handleRowClick(rowData) {
    selectedId === "claims" &&
      getbatchId !== null &&
      history.push(
        `/claims/${rowData.id}?org=${getorg === null ? selectInsurerClaims : getorg
        }&batchId=${getbatchId}&adjType=${getAdjType}&batchName=${getBatchName}`
      );
    selectedId === "claims" &&
      getbatchId === null &&
      history.push(
        `/claims/${rowData.id}?org=${getorg === null ? selectInsurerClaims : getorg
        }&showAnnotation=${showAnnotations}&caseType=${rowData.caseType !== undefined ? rowData.caseType : rowData.case_type
        }`
      );

    if (selectedId !== "claims" && selectedId !== "procedureQuestions") {
      selectedId === "rules"
        ? history.push(`/rules/view/${rowData.id}?org=${selectInsurer}`)
        : history.push(`/${selectedId}/view/${rowData.id}`);
    }
  }
  //Pagination Data for remote fetching
  const paginationData = (data, query) => {
    const responseData = selectedId === "hospitals" ? data.results : data;

    const tableCount =
      selectedId === "hospitals"
        ? data.total_count || 0
        : selectedId === "rules"
          ? data.length
          : data && data.length > 0 && data[0]
            ? data[0].total_count
            : 0;
    setTotalCount(tableCount);
    const page =
      selectedId === "hospitals"
        ? data.page_number || 0
        : data && data.length > 0 && data[0]
          ? data[0].page_number
          : 0;

    return {
      data: responseData,
      page: page === 0 ? 0 : page - 1,
      pageSize: query.pageSize,
      totalCount: tableCount,
    };
  };

  //pagination for filtered data
  const paginate = (data, query) => {
    const tableCount = data && data.length;
    const page = tableCount <= 0 ? 0 : query.page + 1;
    let res = [];
    while (data && data.length > 0) {
      res.push(data.splice(0, query.pageSize));
    }
    const displayData = res && res.length > 0 ? res[page - 1] : res;
    return {
      data: displayData,
      page: page === 0 ? 0 : page - 1,
      pageSize: query.pageSize,
      totalCount: tableCount,
    };
  };

  //Filter Data
  const getFilteredData = (filterby) => {
    let filterQuery = "";

    filterby.map((filtercol, index) =>
      index === filterby.length - 1
        ? (filterQuery = filterQuery.concat(
          createFilterQuery(filtercol.column.field, filtercol.value)
        ))
        : (filterQuery = filterQuery.concat(
          `${createFilterQuery(filtercol.column.field, filtercol.value)} && `
        ))
    );
    const res = filterData && filterData.filter((data) => eval(filterQuery));
    return res;
  };

  //TODO: Remove once filter api is implemented
  // Filter Query based on datatypes
  //Note: For Array of Objects used 'name' field. If field name changes need to update here
  const createFilterQuery = (field, filterWord) => {
    const nestedFieldQuery =
      field === "procedures.procedure_code"
        ? `String(data['procedures'] && data['procedures']['procedure_code'] && data['procedures']['procedure_code']).toLowerCase().includes('${filterWord.toLowerCase()}')`
        : field === "docgroups.hospitals"
          ? `data['hospital_id'] && data['hospital_id'].some(hData=>hData['hospital_code'].toLowerCase().includes('${filterWord.toLowerCase()}'))`
          : field === "alias.conversion_unit"
            ? `data['alias'].some(aliasObj=>String(aliasObj.conversion_unit).includes('${filterWord.toLowerCase()}'))`
            : field === "alias.keyword"
              ? `data['alias'].some(aliasObj=>String(aliasObj.keyword).includes('${filterWord.toLowerCase()}'))`
              : null;

    return filterWord.trim().length > 0
      ? nestedFieldQuery !== null
        ? nestedFieldQuery
        : `((typeof data['${field}'] === 'string' ) ? data['${field}'].toLowerCase().includes('${filterWord.toLowerCase()}') : (Array.isArray(data['${field}'])) ? data['${field}'].some(value=> typeof value === 'string' ? value.toLowerCase().includes('${filterWord.toLowerCase()}') : value['name'].toLowerCase().includes('${filterWord.toLowerCase()}')) : data['${field}']  && Object.keys(data['${field}']).length > 0 ? data['${field}'] && data['${field}']['name'].toLowerCase().includes('${filterWord.toLowerCase()}') : '' )`
      : "data";
  };

  const getRemoteData = async (query) => {
    setPageSize(query.pageSize);
    let page =
      String(newModule) === String(selectedId)
        ? query.page < 0
          ? 0
          : enableSearch === true
            ? 0
            : query.page
        : 0;

    enableSearch === true &&
      cacheDispatch({ type: "SET_ENABLE_SEARCH", payload: false });

    if (enableBatchFetch === true) {
      !(state && state.batchVerification) &&
        cacheDispatch({ type: "SET_ENABLE_BATCH_FETCH", payload: false });
    }

    // Reset Query and Search  for module change
    if (String(newModule) !== String(selectedId)) {
      query.filters = [];
      currentModule !== selectedId &&
        cacheDispatch({ type: "SET_ENABLE_FILTER", payload: false });
    }
    newModule.length < 0 ||
      (newModule !== selectedId && setNewModule(selectedId));

    let url =
      selectedId === "claims" &&
        getbatchId === null &&
        !(state && state.batchVerification === true)
        ? `/claims?status=ADJUDICATED&limit=${query.pageSize}&page_number=${page + 1
        }&org=${selectInsurerClaims}`
        : state && state.batchVerification === true && state.batchId
          ? `/claim/batch/${state.batchId}?limit=${query.pageSize}&page_number=${page + 1
          }`
          : selectedId === "rules"
            ? `/${selectedId}?org=${selectInsurer}&limit=${query.pageSize
            }&page_number=${page + 1}`
            : selectedId === "procedureQuestions"
              ? `/ppq?org=${selectInsurerClaims}&limit=${query.pageSize
              }&page_number=${page + 1}`
              : selectedId === "annotation"
                ? `/annotation?limit=${query.pageSize}&page_number=${page + 1}`
                : `/${selectedId}?limit=${query.pageSize}&page_number=${page + 1}`;

    //Handling filter search for white space- if only white spaces  dont filter
    if (query.filters.length > 0) {
      const filterEmpty = query.filters.filter(
        (fdata) => fdata && fdata.value.trim().length > 0
      );
      query = { ...query, filters: filterEmpty };
    }

    let response =
      query.filters.length > 0
        ? getFilteredData(query.filters)
        : searchQuery !== null
          ? await apiFetch(
            selectedId === "rules"
              ? `/rules/search?org=${selectInsurer}&limit=${query.pageSize
              }&page_number=${page + 1}`
              : getbatchId === null &&
              `/${selectedId}/search?limit=${query.pageSize}&page_number=${page + 1
              }&org=${selectInsurerClaims}`,
            searchQuery,
            "JSON"
          ).catch((e) => {
            console.error(e);
          })
          : getbatchId !== null
            ? await apiFetch(
              `/redirect?org=${getorg || selectInsurerClaims}`,
              JSON.stringify({
                batchId: getbatchId,
                adjType: getAdjType,
              })
            ).catch((error) => {
              return [];
            })
            : await apiFetch(url).catch((error) => {
              return [];
            });

    selectedId === "claims" && getbatchId !== null && setTableData(response);
    !query.filters.length > 0 && setTableData(response);
    ((selectedId === "claims" && getbatchId === null) ||
      enableFilter === false ||
      !query.filters.length > 0) &&
      setLoading(false);

    //Display only adjudicated claims for production users
    response =
      selectedId === "claims" && auth.state.organization !== "vitraya"
        ? response.filter((record) => record.status === "ADJUDICATED")
        : response;

    return (query.filters.length > 0 || query.search.length > 0) &&
      selectedId !== "claims"
      ? paginate(response, query)
      : paginationData(response, query);
  };

  //EnableFilter- state is maintained until module changes(context)
  const handleEnablefilter = () => {
    cacheDispatch({ type: "SET_ENABLE_FILTER", payload: !enableFilter });
  };

  const downloadExcelFile = async () => {
    setFetchError("");
    const data = JSON.stringify(searchQuery);
    const token = auth.state.token;
    const endpoint = "/claims/search?download=True";
    await fetch(`${Config.serverUrl}${endpoint}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Disposition": "attachment; filename=download_file.csv",
        "Content-Type": "text/csv",
      },

      body: data,
    })
      .then((response) => {
        if (response.ok) {
          setFetchError("");
          return response.blob();
        } else {
          setFetchError("Failed to download");
          return Promise.reject(response.detail);
        }
      })
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute(
          "download",
          `claims_data_${Moment(new Date()).format("DD-MM-YYYY")}.csv`
        );
        document.body.appendChild(link);
        link.click();
      })
      .catch((error) => setFetchError("Failed to download"));
  };

  //Highlighting text based on filter search
  const highlightText = (str, row = "") => {
    const filterText =
      tableRef &&
        tableRef.current &&
        tableRef.current.state &&
        tableRef.current.state.query &&
        tableRef.current.state.query.filters[0] &&
        tableRef.current.state.query.filters[0].value
        ? tableRef.current.state.query.filters
        : tableRef.current.state.query.search
          ? tableRef.current.state.query.search
          : [];
    const filterValue =
      typeof filterText === "string"
        ? filterText
        : filterText.find((rowItem) => rowItem.column.field === row);

    let newText = "";
    if (
      (filterText.length > 0 && filterValue && filterValue.value) ||
      typeof filterValue === "string"
    ) {
      try {
        const val =
          typeof filterValue === "string" ? filterValue : filterValue.value;
        let regExp = new RegExp(val, "gi");
        newText = str && str.replace(regExp, `<mark>$&</mark>`);
        return <p dangerouslySetInnerHTML={{ __html: newText }} />;
      } catch (e) {
        console.log(e); // Throws an error when we search some sybols like ().
      }
    } else {
      return str;
    }
  };

  //Displaying procedures, diagnoses etc in claims table from adjudication details
  const fetchRelevantAdjudicationData = (adjudicationDetails, fieldName) => {
    let filterAdjudicationDetails = [];
    adjudicationDetails &&
      adjudicationDetails !== null &&
      Object.values(adjudicationDetails).map(
        (detail) =>
          detail[`${fieldName}`].length > 0 &&
          detail[`${fieldName}`]
            .filter((claimDetail) =>
              "found" in claimDetail
                ? claimDetail &&
                claimDetail.name &&
                claimDetail.name !== undefined &&
                claimDetail.found === true
                : claimDetail &&
                claimDetail.name &&
                claimDetail.name !== undefined
            )
            .map(
              (claimDetailList) =>
              (filterAdjudicationDetails = [
                ...filterAdjudicationDetails,
                claimDetailList.name,
              ])
            )
      );
    return filterAdjudicationDetails;
  };

  const handleCheckboxClick = (rows) => {
    const claimIdList = rows.map((claim) => claim.obj_id);
    setClaimsRerunCount(claimIdList.length);
    setRerunList(claimIdList);
  };
  const handleBatchActionClick = (id, fieldId, option) => {
    setOpenDialog(true);
    setChosenAction({ id: id, option: option });
  };

  const handleDialogClose = () => {
    setOpenDialog(false);
  };

  const handleBatchFetchClick = (id) => {
    cacheDispatch({ type: "SET_ENABLE_BATCH_FETCH", payload: true });
    cacheDispatch({
      type: "SET_CURRENT_HEADER",
      payload: {
        avatarText: "CR",
        title: "Claims to Review",
        url: "/claims",
        id: "claims",
      },
    });

    history.push({
      pathname: `/claims`,
      state: {
        batchVerification: true,
        batchId: id,
        headerText: {
          avatarText: "CR",
          title: "Claims to Review",
          url: "/claims",
          id: "claims",
        },
        selectedId: "claims",
      },
    });
  };

  const handleUserConfirmation = (action) => {
    const data = `${action.option.toLowerCase()}=True`;
    apiFetch(`/claim/batch/${action.id}?${data}`, {
      method: "PUT",
    })
      .then((data) => {
        tableRef && tableRef.current && tableRef.current.onQueryChange();
        setOpenDialog(false);
      })
      .catch((e) => console.log(e));
  };

  const handleSelectInsurer = (option) => {
    switch (option) {
      case "Niva Bupa":
        setSelectInsurer("maxbupa");
        break;
      case "Star Health":
        setSelectInsurer("starhealth");
        break;
      case "ML":
        setSelectInsurer("ML");
        break;
      case "Bajaj":
        setSelectInsurer("bajaj");
        break;
      default:
        setSelectInsurer("vitraya");
    }
  };
  const handleDeleteQuestion = (deleteData) => {
    setDeleteDialog(!deleteDialog);
    setDeleteId(deleteData.id);
  };
  const handleEditQuestion = (editDatas) => {
    setEditDialog(true);
    setEditData(editDatas);
  };
  const editOnlyProcedure = () => {
    history.push(
      `/procedureQuestions/edit?procedureId=${editData.id
      }&org=${selectInsurerClaims}&type=${"onlyEditProcedure"}`
    );
  };
  const editNotProcedure = () => {
    history.push(
      `/procedureQuestions/edit?procedureId=${editData.id
      }&org=${selectInsurerClaims}&type=${"notEditProcedure"}`
    );
  };

  const handleViewDetails = (data) => {
    setInfoDialog(true);
    setInfoData(data);
  };

  return (
    <>
      <Fragment>
        {(selectedId === "claims" ||
          (state && state.selectedId && state.selectedId === "claims")) && (
            <Grid item style={{ marginTop: 20, marginBottom: 20 }}>
              <FilterClaim />
            </Grid>
          )}
        {selectedId !== "claims" &&
          getAdjType === null &&
          selectedId !== "rules" &&
          selectedId !== "procedureQuestions" &&
          auth.state.organization === "vitraya" && (
            <Grid item xs={12}>
              <Checkbox
                checked={enableFilter}
                color="primary"
                onChange={handleEnablefilter}
                inputProps={{ "aria-label": "primary checkbox" }}
              />
              <Typography variant="subtitle2" display="inline">
                Enable filter options
              </Typography>
            </Grid>
          )}
        {selectedId === "rules" && (
          <>
            <h1>Procedure Protocol </h1>
            <SelectInsurer handleSelectInsurer={handleSelectInsurer} />
            <ProcedureFilter
              selectInsurer={selectInsurer}
              setOpenTable={setOpenTable}
              selectId={selectedId}
            />
          </>
        )}
        {selectedId === "procedureQuestions" && (
          <ProcedureFilter
            selectInsurer={selectInsurer}
            selectId={selectedId}
          />
        )}
        {claimsRerunCount > 0 && (
          <Grid
            item
            xs={12}
            style={{ backgroundColor: "#b3e5fc", padding: 10 }}
          >
            <Typography
              variant="body2"
              style={{
                opacity: "0.7",
                fontWeight: 500,
                marginLeft: 20,
                color: "#002984",
              }}
            >{`${claimsRerunCount} row${claimsRerunCount > 1 ? "s" : ""
              } selected`}</Typography>
          </Grid>
        )}
        <Grid item xs={12}>
          <ThemeProvider theme={colorTheme}>
            {selectedId !== "rules" && (
              <MaterialTable
                tableRef={tableRef}
                title={`${(state && state.headerText && state.headerText.title) ||
                  (selectedHeaderText && selectedHeaderText.title) ||
                  "Claims to Review"
                  } - (${selectedId === "procedures"
                    ? procedureCount
                    : totalCount ||
                    (tableData && tableData[0] && tableData[0].total_count) ||
                    0
                  })`}
                isLoading={loading ? loading : false}
                style={{
                  boxShadow: "none",
                  borderRadius: 0,
                  whiteSpace: "normal",
                  wordBreak: "normal",
                  // width:'100vw'
                }}
                columns={columns && columns.length > 0 ? columns : []}
                data={(query) => getRemoteData(query)}
                options={{
                  paging: true,
                  pageSize: pageSize || 50,
                  pageSizeOptions: [10, 25, 50, 100],
                  emptyRowsWhenPaging: false,
                  paginationPosition: "both",
                  showTextRowsSelected: false,
                  sorting: true,
                  //search: true,
                  actionsColumnIndex: -1,
                  draggable: false,
                  search: false,
                  filtering: enableFilter,
                  selection: selectedId === "claims" ? true : false,
                  headerStyle: {
                    position: "sticky",
                    top: "0",
                  },
                  maxBodyHeight: "500px",

                  rowStyle: (rowData, index) => {
                    return {
                      padding: 10,
                      backgroundColor: `${Number(index) % 2 === 0 ? "#f2f2f2" : "#fff"
                        }`,
                    };
                  },
                }}
                actions={
                  props.showEditDelete === true
                    ? selectedId === "procedureQuestions" && [
                      {
                        icon: () => <InfoIcon />,
                        tooltip: "Click here to view details",
                        onClick: (event, rowData) =>
                          handleViewDetails(rowData),
                      },
                      {
                        icon: () => <EditIcon />,
                        tooltip: "Edit Question",
                        onClick: (event, rowData) =>
                          handleEditQuestion(rowData),
                      },
                      {
                        icon: () => <DeleteIcon />,
                        tooltip: "Delete Question",
                        onClick: (event, rowData) =>
                          handleDeleteQuestion(rowData),
                      },
                    ]
                    : selectedId === "procedureQuestions" && [
                      {
                        icon: () => <InfoIcon />,
                        tooltip: "Click here to view details",
                        onClick: (event, rowData) =>
                          handleViewDetails(rowData),
                      },
                    ]
                }
                onSelectionChange={(rows) => {
                  handleCheckboxClick(rows);
                }}
                onRowClick={(event, rowData) => {
                  handleRowClick(rowData);
                }}
                localization={{
                  toolbar: {
                    searchPlaceholder: "Enter data to search",
                    emptyDataSourceMessage: "No Data Found",
                    nRowsSelected: "",
                  },
                }}
                components={
                  ({
                    OverlayLoading: (props) => {
                      return (
                        // <div
                        //   style={{
                        //     display: 'table',
                        //     width: '100%',
                        //     height: '100%',
                        //     backgroundColor: fade(
                        //       props.theme.palette.background.paper,
                        //       0.7
                        //     ),
                        //   }}
                        // >
                        //   <div
                        //     style={{
                        //       display: 'table-cell',
                        //       width: '100%',
                        //       height: '100%',
                        //       paddingTop: 300,
                        //       verticalAlign: 'top',
                        //       textAlign: 'center',
                        //     }}
                        //   >

                        //     <CircularProgress />
                        //   </div>
                        // </div>
                        <Loading />
                      );
                    },
                  },
                  {
                    Toolbar: (props) => (
                      <Grid item container direction="row">
                        <Grid item xs={10}>
                          <MTableToolbar {...props} />
                        </Grid>
                        {(selectedId === "claims" ||
                          selectedId === "procedureQuestions") &&
                          auth.state.organization === "vitraya" &&
                          searchQuery !== null && (
                            <Grid
                              item
                              xs={2}
                              style={{ marginTop: 10 }}
                              container
                              justify="flex-end"
                            >
                              <Grid item style={{ marginTop: 15 }}>
                                <Typography
                                  variant="caption"
                                  style={{ color: "red" }}
                                >
                                  {fetchError}
                                </Typography>
                              </Grid>
                              <Grid item>
                                <SmallLightTooltip
                                  title={`Download Excel File`}
                                  placement="bottom"
                                >
                                  <IconButton
                                    size="medium"
                                    onClick={downloadExcelFile}
                                    style={{ color: "#002884" }}
                                  >
                                    <FaRegFileExcel />
                                  </IconButton>
                                </SmallLightTooltip>
                              </Grid>
                            </Grid>
                          )}
                      </Grid>
                    ),
                  })
                }
              />
            )}
            {selectedId === "rules" && openTable === true && (
              <MaterialTable
                tableRef={tableRef}
                title={`${(state && state.headerText && state.headerText.title) ||
                  (selectedHeaderText && selectedHeaderText.title) ||
                  "Claims to Review"
                  } - (${totalCount ||
                  (tableData && tableData[0] && tableData[0].total_count) ||
                  0
                  })`}
                isLoading={loading ? loading : false}
                style={{
                  boxShadow: "none",
                  borderRadius: 0,
                  whiteSpace: "normal",
                  wordBreak: "normal",
                }}
                columns={columns && columns.length > 0 ? columns : []}
                data={(query) => getRemoteData(query)}
                options={{
                  paging: true,
                  pageSize: pageSize || 50,
                  pageSizeOptions: [10, 25, 50, 100],
                  emptyRowsWhenPaging: false,
                  paginationPosition: "both",
                  showTextRowsSelected: false,
                  sorting: true,
                  //search: true,
                  draggable: false,
                  search: false,
                  filtering: enableFilter,
                  selection: selectedId === "claims" ? true : false,

                  rowStyle: (rowData, index) => {
                    return {
                      padding: 10,
                      backgroundColor: `${Number(index) % 2 === 0 ? "#f2f2f2" : "#fff"
                        }`,
                    };
                  },
                }}
                onSelectionChange={(rows) => {
                  handleCheckboxClick(rows);
                }}
                onRowClick={(event, rowData) => {
                  handleRowClick(rowData);
                }}
                localization={{
                  toolbar: {
                    searchPlaceholder: "Enter data to search",
                    emptyDataSourceMessage: "No Data Found",
                    nRowsSelected: "",
                  },
                }}
                components={{
                  OverlayLoading: (props) => {
                    return (
                      // <div
                      //   style={{
                      //     display: 'table',
                      //     width: '100%',
                      //     height: '100%',
                      //     backgroundColor: fade(
                      //       props.theme.palette.background.paper,
                      //       0.7
                      //     ),
                      //   }}
                      // >
                      //   <div
                      //     style={{
                      //       display: 'table-cell',
                      //       width: '100%',
                      //       height: '100%',
                      //       paddingTop: 300,
                      //       verticalAlign: 'top',
                      //       textAlign: 'center',
                      //     }}
                      //   >

                      //     <CircularProgress />
                      //   </div>
                      // </div>
                      <Loading />
                    );
                  },
                }}
              />
            )}
          </ThemeProvider>
        </Grid>
        <FormDialog
          openDialog={openDialog}
          setOpenDialog={setOpenDialog}
          buttonText={["Cancel", "Yes"]}
          headerText={"Confirm the action"}
          displayText={`Are you sure you want to  ${chosenAction && chosenAction.option ? chosenAction.option : ""
            } the batch?`}
          handleClick={handleDialogClose}
          handleButtonClick={handleUserConfirmation}
          action={chosenAction}
        />
        <FormDialog
          openDialog={editDialog}
          setOpenDialog={setEditDialog}
          buttonText={["Edit only Procedure", "Edit other than Procedure"]}
          editOnlyProcedure={editOnlyProcedure}
          handleNotProcedure={editNotProcedure}
        />
        <FormDialog
          openDialog={infoDialog}
          setOpenDialog={setInfoDialog}
          data={infoData}
          viewDataInComponent={"questionInfo"}
          headerText={`Information of the question in ${infoData.procedure_name}`}
        />
        <DeleteDialog
          openDialog={deleteDialog}
          setOpenDialog={setDeleteDialog}
          deleteId={deleteId}
          org={selectInsurerClaims}
        />
      </Fragment>
    </>
  );
}

export default TableList;
