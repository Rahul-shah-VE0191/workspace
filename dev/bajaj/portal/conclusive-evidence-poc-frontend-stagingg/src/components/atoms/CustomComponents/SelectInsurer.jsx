import React, { Fragment } from "react";
import FormMenu from "../FormComponents/FormMenu";

export default function SelectInsurer(props) {
  return (
    <Fragment>
      <FormMenu
        options={["Vitraya", "Star Health", "Niva Bupa", "ML", "Bajaj"]}
        handleMenuItemClick={props.handleSelectInsurer}
        selectOptionOnly={true}
      />
    </Fragment>
  );
}
