import React, { useEffect } from "react";

import TextField from "@material-ui/core/TextField";
import CheckBoxIcon from "@material-ui/icons/CheckBox";
import CheckBoxOutlineBlankIcon from "@material-ui/icons/CheckBoxOutlineBlank";
import Autocomplete from "@material-ui/lab/Autocomplete";
import useApiFetch from "../../../hooks/useApiFetch";
import { createFilterOptions } from "@material-ui/lab/Autocomplete";

// const icon = <CheckBoxOutlineBlankIcon fontSize='small' />;
// const checkedIcon = <CheckBoxIcon fontSize='small' color='secondary' />;
const filterOptions = createFilterOptions({
  limit: 70,
});

function FormAutocomplete(props) {
  const apiFetch = useApiFetch();
  const { manualOption = false, clear, setClear } = props;
  const [open, setOpen] = React.useState(false);
  const [options, setOptions] = React.useState([]);
  const [selectedOption, setSelectedOption] = React.useState({});

  const loading = open && options.length === 0;

  useEffect(() => {
    let active = true;

    if (!loading) {
      return undefined;
    }
    let url = `/${props.module}`;

    if (props.module === "rules") {
      setOptions(props.rulesTemplateList);
    } else if (props.module === "attributeMapping" || manualOption === true) {
      setOptions(props.optionList);
    } else if (props.module === "questions") {
      setOptions(props.optionData);
    } else if (props.type === "alias") {
      apiFetch(`${url}/${props.id}?name=${props.name}`).then((data) => {
        data.alias.length !== 0
          ? setOptions(data.alias)
          : setOptions(["No Alias"]);
      });
    } else {
      apiFetch(`${url}?getall&org=${props.selectInsurer}`)
        .then((data) => {
          if (data) {
            const dataList = props.module === "hospitals" ? data.results : data;
            if (props.removeSelected === true) {
              const manualFilteredData = dataList.filter(
                (item) => !props.selectedDocIdList.includes(item.id)
              );
              setOptions(manualFilteredData);
            } else {
              setOptions(dataList);
            }
          } else {
            setOptions([]);
          }
        })
        .catch((error) => console.log(error));
      // setOptions(customData);
    }
    return () => {
      active = false;
    };
  }, [loading]);

  useEffect(() => {
    if (!open) {
      setOptions([]);
    }
  }, [open]);
  useEffect(() => {
    if (!props.resetFilter) return;
    if (props.resetFilter && props.resetFilter === true) {
      setSelectedOption([]);
      props.setResetFilter(false);
    }
  }, [props.resetFilter]);
  useEffect(() => {
    clear === true && setSelectedOption({});
    clear === true && setClear(false);
  }, [clear]);

  useEffect(() => {
    let url = props.module;
    if (
      props &&
      props.selectedValue &&
      props.selectedValue !== undefined &&
      Object.keys(props.selectedValue).length > 0
    ) {
      setSelectedOption(props.selectedValue);
    }
  }, [props.selectedValue]);

  const displayOptionText = (option) => {
    const keys = Object.values(props.displayValue);
    let label = "";
    keys.map(
      (key, i) =>
        (label = label.concat(
          Number(keys.length - 1) === i ? `${option[key]}` : `${option[key]} - `
        ))
    );
    return label;
  };

  return (
    <React.Fragment>
      <Autocomplete
        id={props.id || "autoComplete"}
        size="small"
        multiple={props.multiple || false}
        disabled={props.disabled || false}
        options={options}
        open={open}
        onOpen={() => {
          setOpen(true);
        }}
        onClose={() => {
          setOpen(false);
        }}
        groupBy={
          props.groupBy === true
            ? (option) => option[`${props.groupByField}`]
            : undefined
        }
        getOptionLabel={(option) => {
          return option && Object.keys(option).length > 0
            ? props.displayValue === "STRINGARRAY" || typeof option === "string"
              ? option
              : typeof option[props.displayValue] === "string"
              ? `${option[props.displayValue]}`
              : props.displayValue.option1
              ? `${displayOptionText(option)}`
              : ""
            : "";
        }}
        getOptionSelected={(option, value) => {
          return props.displayValue === "STRINGARRAY"
            ? value && option && option === value
            : value && option && option.id === value.id;
        }}
        loading={loading}
        value={
          selectedOption !== null && selectedOption !== undefined
            ? selectedOption
            : ""
        }
        filterOptions={filterOptions}
        renderInput={(params) => (
          <TextField
            {...params}
            required={props.required}
            placeholder={props.placeholder || ""}
            label={props.label}
            variant="outlined"
            margin="dense"
            fullWidth
            style={{ fontSize: 14 }}
          />
        )}
        onChange={(_, data) => {
          setSelectedOption(data);

          props.fieldId
            ? props.setSelectedData(data, props.fieldId)
            : props.setSelectedData(data !== null ? data : {});
        }}
      />
    </React.Fragment>
  );
}

export default FormAutocomplete;
