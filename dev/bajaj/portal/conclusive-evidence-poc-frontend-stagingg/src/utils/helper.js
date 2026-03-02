import React from "react";
import { map, compact, omit, pick, filter, size } from "lodash";

export function getPrimaryProcedure(claim) {
  if (!claim || !claim.adjudicationDetails) return {};

  for (const [procedure, detail] of Object.entries(claim.adjudicationDetails)) {
    if (detail.primary) {
      if (detail.procedures.length === 0) {
        detail.procedures.push({ name: "No procedure found" });
      }
      return {
        name: procedure,
        detail: detail,
      };
    }
  }
}

export function formatDate(date) {
  let localDate = "";
  // Dates in API are in IST
  if (date && !(date instanceof Date) && date.length > 0)
    localDate = date.substring(0, 10);
  // Assuming that the date object is in UTC, convert to ITC
  else
    localDate = new Date(date - date.getTimezoneOffset() * 60 * 1000)
      .toISOString()
      .substring(0, 10);

  return localDate;
}

// Given claimid as,
//      <date>-<claimid>
// returns
//       <claimid>
export function getClaimID(id) {
  const claimIds = id.match(/\d+-(.*)/);
  return claimIds && claimIds[1];
}

export function getFileName(url, claimid) {
  const regex = /[^\/]+(?=\.pdf$|$)/i;
  const filenames = url.match(regex);
  const finalName = filenames ? filenames[0] : null;

  const strippedName = finalName
    ? finalName.startsWith("/")
      ? finalName.slice(1)
      : finalName
    : "document";

  return strippedName.split("?")[0];
}

export function extractOverridesValue(overrideArray, fieldNames = []) {
  let resultArray = [];
  //Maintain same index for fieldName and field to extract from list of arrays
  // TODO: Need to optimize the above dependency
  const extractingFieldName = [
    "hospital_code",
    "procedure_code",
    "name",
    "name",
  ];
  const extractedOverrides = overrideArray.map(
    (arrayItem) => arrayItem.overrides
  );
  extractedOverrides.map((overrideItems) => {
    let overrideObj = {};
    fieldNames &&
      fieldNames.length > 0 &&
      fieldNames.map((fieldName, index) => {
        const extractedData =
          overrideItems &&
          overrideItems[fieldName] &&
          overrideItems[fieldName].length > 0
            ? overrideItems[fieldName].map((field) =>
                typeof field === "string"
                  ? field
                  : field[`${extractingFieldName[index]}`]
              )
            : [];
        overrideObj = {
          ...overrideObj,
          ...{ [`${fieldName}`]: extractedData },
        };
      });
    const validArray = overrideObj.override_value.length > 0;

    resultArray = validArray ? [...resultArray, overrideObj] : resultArray;
  });

  return resultArray;
}

export function checkCanAddOverride(accordionOverrideList) {
  const validData =
    accordionOverrideList &&
    accordionOverrideList.length > 0 &&
    accordionOverrideList[0] &&
    accordionOverrideList[0].overrides &&
    ((accordionOverrideList[accordionOverrideList.length - 1].overrides
      .hospitals &&
      accordionOverrideList[accordionOverrideList.length - 1].overrides
        .hospitals.length > 0) ||
      (accordionOverrideList[accordionOverrideList.length - 1].overrides
        .procedures &&
        accordionOverrideList[accordionOverrideList.length - 1].overrides
          .procedures.length > 0) ||
      (accordionOverrideList[accordionOverrideList.length - 1].overrides
        .override_value &&
        accordionOverrideList[accordionOverrideList.length - 1].overrides
          .override_value.length > 0));

  return validData;
}

//Checks single object exists or not and  filter a field and merge
export function checkFieldHaveDataAndFilterAField(
  finalData = {},
  field,
  fieldName
) {
  if (finalData && finalData[`${field}`] && finalData[`${field}`].length > 0) {
    return {
      ...finalData,
      [`${field}`]: finalData[`${field}`].map((item) => item[`${fieldName}`]),
    };
  } else {
    return finalData;
  }
}

//extract strings from array od strings or array of objects

export function extractStringsFromArray(arrayList, fieldName) {
  let resultText = [];
  arrayList &&
    arrayList.map((item) => {
      typeof item === "string"
        ? (resultText = [...resultText, item])
        : (resultText = [...resultText, item[`${fieldName}`]]);
    });
  return resultText.length > 0 ? resultText.join(", ") : "";
}

export function findDifferencesForOverrides(newItem, existingItem) {
  const objectKeys = [
    "hospitals",
    "procedures",
    "override_value",
    "exclude_document_headers",
  ];
  const fields = ["hospital_code", "procedure_code", "name", "name"];
  let differencedata = { added: {}, deleted: {}, overrideChanged: false };
  let addedItems = {};
  let deletedItems = {};
  let filteredNewItems = {};

  objectKeys.map((fieldName, index) => {
    const filterField =
      newItem && newItem.overrides && newItem.overrides[`${fieldName}`]
        ? newItem.overrides[`${fieldName}`]
        : newItem[`${fieldName}`];
    filteredNewItems = {
      ...filteredNewItems,
      [`${fieldName}`]: filterField.map((field) =>
        typeof field === "string" ? field : field[fields[index]]
      ),
    };
    addedItems = {
      ...addedItems,
      [`${fieldName}`]: filteredNewItems[`${fieldName}`].filter(
        (item) =>
          existingItem &&
          existingItem.overrides &&
          existingItem.overrides[`${fieldName}`] &&
          !existingItem.overrides[`${fieldName}`].includes(item)
      ),
    };

    deletedItems = {
      ...deletedItems,
      [`${fieldName}`]:
        existingItem &&
        existingItem.overrides &&
        existingItem.overrides[`${fieldName}`] &&
        existingItem.overrides[`${fieldName}`].filter(
          (item) => !filteredNewItems[`${fieldName}`].includes(item)
        ),
    };
    if (
      (addedItems[`${fieldName}`] && addedItems[`${fieldName}`].length > 0) ||
      (deletedItems[`${fieldName}`] && deletedItems[`${fieldName}`].length > 0)
    ) {
      differencedata = {
        ...differencedata,
        added: { ...addedItems },
        deleted: { ...deletedItems },
        overrideChanged: true,
      };
    }
  });

  return differencedata;
}

//alias Helper functions

export const fetchIndexValue = (list, option) => {
  let indexValue = list && list.length > 0 ? list.length - 1 : 0;
  if (option === "Last") {
    const newIndexValue = indexValue - 1 > 0 ? indexValue - 1 : 0;
    indexValue =
      list &&
      list[list.length - 1] &&
      list[list.length - 1].alias &&
      list[list.length - 1].alias.length > 0
        ? indexValue
        : newIndexValue;
  }
  return Number(indexValue);
};

export const extractAlias = (resetList, type = false) => {
  let aliaslist = [];
  resetList && resetList.length > 0
    ? resetList.map((alias, i) => {
        aliaslist.push({ alias: alias, id: i });
        if (resetList.length - 1 === i)
          aliaslist.push({ alias: "", id: i + 1 });
      })
    : type === "ARRAYOFARRAY"
    ? aliaslist.push({ id: 1, list: [{ alias: "", id: 0 }] })
    : aliaslist.push({ alias: "", id: 1 });
  return aliaslist || [];
};

export const extractToArrayOfObjectsWithId = (arrayList, fieldName) => {
  let list = [];
  if (arrayList.length > 0) {
    arrayList.map((item, i) => {
      list.push({ [`${fieldName}`]: item, id: i });
      if (arrayList.length - 1 === i)
        list.push({ [`${fieldName}`]: "", id: i + 1 });
    });
  } else {
    list.push({ [`${fieldName}`]: "", id: 1 });
  }
  return list;
};

function extractData(item, fieldName) {
  const listData = [];
  typeof item === "string"
    ? listData.push({ id: 0, [`${fieldName}`]: item })
    : item.map((itemData, index) =>
        listData.push({ id: index, [`${fieldName}`]: itemData })
      );
  return listData;
}
export const extractToArrayOfArrayObjectsWithId = (arrayList, fieldName) => {
  let list = [];
  if (arrayList.length > 0) {
    arrayList.map((item, i) => {
      const listData = extractData(item, fieldName);
      list.push({ list: [...listData], id: i });
      if (arrayList.length - 1 === i)
        list.push({ id: i + 1, list: [{ [`${fieldName}`]: "", id: 0 }] });
    });
  } else {
    list.push({ id: 1, list: [{ [`${fieldName}`]: "", id: 0 }] });
  }
  return list;
};

export const extractPatternOverrideForDB = (arrayList) => {
  let list = [];
  const data = map(arrayList, (item) => omit(item, "id"));
  data.map((item) => {
    const hosCode =
      item &&
      item.hospitals.map((hosItem) =>
        typeof hosItem === "string" ? hosItem : hosItem.hospital_code
      );
    const overridesData =
      item &&
      item.overrides &&
      item.overrides.map((ovrItem) => map(ovrItem, (item) => omit(item, "id")));

    const newItem = { hospitals: hosCode, override: overridesData };
    list = [...list, newItem];
  });

  return list;
};

export const extractPatternOverrideForView = (arrayList) => {
  let list = [];

  list =
    arrayList &&
    arrayList.map((listItem, index) => ({
      hospitals: listItem.hospitals,
      id: index,
      active: false,
      overrides:
        listItem &&
        listItem.override &&
        listItem.override.map((item, index) =>
          map(item, (item, itemIndex) => ({ ...item, id: itemIndex }))
        ),
    }));
  return list;
};
