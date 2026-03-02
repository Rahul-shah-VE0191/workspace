import React, { useEffect, useMemo, useRef, useState } from "react";
import { Multiselect } from "multiselect-react-dropdown";
import useApiFetch from "../../../hooks/useApiFetch";
import Checkbox from "@material-ui/core/Checkbox";
import TextField from "@material-ui/core/TextField";
import Autocomplete from "@material-ui/lab/Autocomplete";
import CheckBoxOutlineBlankIcon from "@material-ui/icons/CheckBoxOutlineBlank";
import CheckBoxIcon from "@material-ui/icons/CheckBox";
import { createFilterOptions } from "@material-ui/lab/Autocomplete";
import { uniqBy } from "lodash";

const filterOptions = createFilterOptions({
  limit: 50,
});
const filter = createFilterOptions();

const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = (
  <CheckBoxIcon fontSize="small" style={{ color: "#2196f3" }} />
);

function FormMultiSelect(props) {
  const apiFetch = useApiFetch();
  const [open, setOpen] = React.useState(false);
  const [multiSelectList, setMultiSelectList] = useState([]);
  const [selectedOption, setSelectedOption] = React.useState([]);
  const loading = open && multiSelectList && multiSelectList.length === 0;
  const { manualOption = false } = props;
  const [searchData, setSearchData] = useState([]);

  useEffect(() => {
    let active = true;

    if (!loading) {
      return undefined;
    }

    let url = `/${props.module}`;
    if (props?.module === "claims" || manualOption === true) {
      setMultiSelectList(props.optionsData);
    } else if (props?.module === "rules") {
      apiFetch(`${url}?getall&org=${props.selectInsurer}`);
    } else if (props?.module === "batchs") {
      apiFetch(
        `/claim/batch/${props.URL}/getAll?downloaded=true&org=${props.selectInsurer}`
      ).then((data) => {
        setMultiSelectList(data);
      });
    } else {
      apiFetch(`${url}?org=${props?.selectInsurer}&getall`)
        .then((data) => {
          const resultData = props.module === "hospitals" ? data.results : data;
          if (props.uniqueParam && props.uniqueParam === "COVID") {
            const covidData = data.filter(
              (cData) => cData.procedure_code === "id003a"
            );
            setMultiSelectList(covidData);
          } else {
            setMultiSelectList(resultData);
          }
        })
        .catch((error) => console.log(error));
    }
    return () => {
      active = false;
    };
  }, [loading]);

  useEffect(() => {
    if (!open) {
      setMultiSelectList([]);
    }
  }, [open]);

  useEffect(() => {
    let url = props.module;
    if (
      props.multiuseFlag === "exclude_document_headers" ||
      props.multiuseFlag === "override_value"
    ) {
      setSelectedOption(props.selectedValue);
    }

    if (
      props.selectedValue !== undefined &&
      props.selectedValue !== null &&
      props.selectedValue.length > 0
    ) {
      const overrideText = props.selectedValue.some(
        (item) => typeof item === "string"
      );
      if (
        (props.override === true && overrideText === true) ||
        props.customFetch === true
      ) {
        let fetchedVal = [];
        apiFetch(
          `/${props.module}?getall&org=${props.selectInsurer}&org${props.selectInsurer} `
        ).then((allData) => {
          const dataList =
            props.module === "hospitals" ? allData.results : allData;

          props.selectedValue.map((item, index) => {
            if (typeof item === "string") {
              fetchedVal = [
                ...fetchedVal,
                ...uniqBy(
                  dataList.filter((data) => data[props.field] === item),
                  "name"
                ),
              ];
            } else if (item && item.id) {
              fetchedVal = [
                ...fetchedVal,
                ...dataList.filter((data) => data.id === item.id),
              ];
            }

            if (index === props.selectedValue.length - 1) {
              setSelectedOption(fetchedVal);
            }
          });
        });
      } else {
        setSelectedOption(props.selectedValue);
      }
    }
  }, [props.selectedValue]);
  useEffect(() => {
    if (!props.resetFilter) return;
    if (props.resetFilter && props.resetFilter === true) {
      setSelectedOption([]);
      props.setResetFilter(false);
    }
  }, [props.resetFilter]);

  const handleSelectedItems = (data) => {
    const items = {
      [`${props.id}`]:
        data.length > 0
          ? data.map((item) => (typeof item === "string" ? item : item.id))
          : [],
    };

    const manualItems =
      props && props.manualFilter && props.manualFilter === true
        ? data.map((item) =>
            typeof item === "string" ? item : item[`${props.manualFilterField}`]
          )
        : [];

    props && props.returnValue && props.returnValue === "ALL"
      ? props.handleSelect({ [`${props.id}`]: data }, props.tid)
      : props && props.override && props.override === true
      ? props.handleSelect(data, props.id)
      : props.handleSelect(items);
  };

  const displayOptionText = (option) => {
    const keys = Object.values(props.displayValue);

    let label = "";
    keys.map(
      (key, i) =>
        (label = label.concat(
          Number(keys.length - 1) === i
            ? `${
                props &&
                props.displayType &&
                props.displayType === "CUSTOMDISPLAY"
                  ? option[key].slice(
                      option[key].length - 5,
                      option[key].length
                    )
                  : option[key]
              }`
            : `${option[key]} - `
        ))
    );
    return label;
  };

  const handleChange = (event, data) => {
    if (
      data.find(
        (option) =>
          (props.module !== "batchs" && option.name === "Select All") ||
          (props.module === "batchs" && option === "Select All")
      )
    ) {
      searchData.length !== 0 && setSelectedOption(searchData);
      searchData.length !== 0 && handleSelectedItems(searchData);
    } else {
      setSelectedOption(data);
      handleSelectedItems(data);
    }
  };
  const handleSearchInput = (input) => {
    const filteredArray = [];
    input !== "" &&
      input.length >= 4 &&
      multiSelectList.length !== 0 &&
      multiSelectList.map((option) => {
        props.module !== "batchs" &&
          input !== "" &&
          option["name"].includes(input) &&
          filteredArray.push(option);
        props.module === "batchs" &&
          input !== "" &&
          option.includes(input) &&
          filteredArray.push(option);
      });
    filteredArray.length !== 0 &&
      input !== "" &&
      input.length >= 4 &&
      setSearchData(filteredArray);
  };

  return (
    <React.Fragment>
      <Autocomplete
        multiple
        limitTags={20}
        id={props.id}
        open={open}
        size={props.size || "medium"}
        onOpen={() => {
          setOpen(true);
        }}
        onClose={() => {
          setOpen(false);
        }}
        disableCloseOnSelect
        options={multiSelectList}
        filterOptions={(options, params) => {
          const filtered = filter(options, params);
          multiSelectList.length !== 0 &&
            props.selectALL === true &&
            selectedOption.length === 0 &&
            params.inputValue !== "" &&
            handleSearchInput(params.inputValue);
          return multiSelectList.length !== 0 &&
            props.selectALL === true &&
            selectedOption.length === 0 &&
            props.module !== "batchs"
            ? [
                { name: "Select All", procedure_code: "Select All" },
                ...filtered,
              ]
            : multiSelectList.length !== 0 &&
              props.selectALL === true &&
              selectedOption.length === 0 &&
              props.module === "batchs"
            ? ["Select All", ...filtered]
            : [...filtered];
        }}
        disabled={props.disabled || false}
        getOptionLabel={(option) => {
          return option && Object.keys(option).length > 0
            ? props.displayValue === "STRINGARRAY"
              ? option
              : props &&
                props.displayType &&
                props.displayType === "CUSTOMDISPLAY"
              ? option[props.displayValue.option1] === null
                ? "null"
                : option[props.displayValue.option1]
              : typeof option === "string"
              ? option
              : typeof option[props.displayValue] === "string"
              ? `${option[props.displayValue]}`
              : props.displayValue.option1
              ? `${displayOptionText(option)}`
              : ""
            : "";
        }}
        // (!data.procedure_code?.includes('_preauth') ===true  || !data.procedure_code?.includes('_pre auth') ===true )
        renderInput={(params) => (
          <TextField
            {...params}
            variant="outlined"
            placeholder={props.placeholder}
            style={{ fontSize: 14 }}
          />
        )}
        renderTags={props.renderTags}
        renderOption={(option, { selected }) => {
          return (
            <React.Fragment>
              <Checkbox
                icon={icon}
                checkedIcon={checkedIcon}
                style={{ marginRight: 8 }}
                checked={selected}
              />
              {option && Object.keys(option).length > 0
                ? props.displayValue === "STRINGARRAY"
                  ? option
                  : typeof option === "string"
                  ? option
                  : typeof option[props.displayValue] === "string"
                  ? `${option[props.displayValue]}`
                  : props.displayValue.option1
                  ? `${displayOptionText(option)}`
                  : ""
                : ""}
            </React.Fragment>
          );
        }}
        getOptionSelected={(option, value) => {
          return props.displayValue === "STRINGARRAY"
            ? value && option && option === value
            : props.manualFilter === true
            ? typeof option === "string"
              ? option === value[`${props.manualFilterField}`]
              : typeof value === "string"
              ? option[`${props.manualFilterField}`] === value
              : value &&
                option &&
                option[`${props.manualFilterField}`] ===
                  value[`${props.manualFilterField}`]
            : typeof value === "string"
            ? option[props.manualFilterField] === value
            : value && option && option["id"] === value["id"];
        }}
        value={
          selectedOption !== null && selectedOption.length > 0
            ? selectedOption
            : []
        }
        onChange={handleChange}
      />
    </React.Fragment>
  );
}

export default FormMultiSelect;
