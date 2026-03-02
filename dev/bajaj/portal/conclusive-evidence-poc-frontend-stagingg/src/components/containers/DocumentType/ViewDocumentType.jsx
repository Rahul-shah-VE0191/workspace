import React, { Fragment, useState, useEffect } from 'react';
import Style from '../style';
import {
  Grid,
  Table,
  TableHead,
  TableBody,
  TableCell,
  TableRow,
  Chip,
  Typography,
} from '@material-ui/core';
import TableComponent from '../../atoms/CustomComponents/TableComponent';
import DoctypeConfigurationForm from './DoctypeConfigurationForm';
import useApiFetch from '../../../hooks/useApiFetch';
import { map, mapKeys, pickBy, find } from 'lodash';
import { useParams, useHistory } from 'react-router-dom';

function ViewDocumentType(props) {
  const { path = '', viewName = '', code = '' } = useParams();
  const { viewData } = props;
  const apiFetch = useApiFetch();
  const [editData, setEditData] = useState([]);
  const [documentList, setDocumentList] = useState([]);
  const [hospitalCodeList, setHospitalCodeList] = useState([]);
  const [editDocumentData, setEditDocumentData] = React.useState({});
  const [addConfig, setAddConfig] = React.useState(false);

  const classes = Style();
  useEffect(() => {
    setHospitalCodeList(viewData.hospital_id);
    setDocumentList(viewData.docgroup_id);
    setEditData([{ ...viewData }]);
  }, [viewData]);

  const handleEditIconClick = (rowData) => {
    setEditDocumentData(rowData);
    setAddConfig('edit');
  };
  const handleViewClick = (rowData) => {
    setEditDocumentData(rowData);
    setAddConfig('view');
  };
  const handleRemoveIconClick = (dataId) => {
    const data = { ...editData[0] };
    const docData = documentList.find((item) => item.id === dataId);
    const filteredData = pickBy(
      data.docgroupConfig_id,
      (value, key) => key !== docData.id && key !== docData.name
    );
    let newDocConfigObj = {};
    mapKeys(filteredData, function (value, key) {
      const fetchKey = find(data.docgroup_id, (dData) => dData.name === key);
      newDocConfigObj = {
        ...newDocConfigObj,
        [`${fetchKey.id}`]: value,
      };
    });
    const hosData =
      hospitalCodeList && hospitalCodeList.hospitalCode
        ? hospitalCodeList.hospitalCode
        : hospitalCodeList;
    const hospitalData = hospitalCodeList
      ? map(hosData, (hData) => (typeof hData === 'string' ? hData : hData.id))
      : [];
    const finalData = {
      ...data,
      docgroupConfig_id: newDocConfigObj,
      hospital_id: hospitalData,
    };
    const viewData = { method: 'PUT', data: JSON.stringify(finalData) };
    apiFetch(`/${path}/${finalData.id}`, viewData)
      .then((result) => {
        setHospitalCodeList(result.hospital_id);
        setDocumentList(result.docgroup_id);
        setEditData([{ ...result }]);
      })
      .catch((error) => {
        console.log(error);
      });
  };
  return (
    <Fragment>
      <Table
        style={{
          width: '100%',
          border: '1px solid #e0e0e0',
        }}
      >
        <TableBody>
          <TableRow>
            <TableCell
              component='th'
              scope='row'
              style={{
                width: '25%',
                padding: 8,
              }}
              padding={'none'}
            >
              <Typography
                variant='body2'
                style={{
                  padding: 10,
                  fontSize: 14,
                  fontWeight: 500,
                  opacity: '0.5',
                }}
              >
                Hospital Codes
              </Typography>
            </TableCell>
            <TableCell
              style={{
                padding: 8,
              }}
              padding={'none'}
            >
              {viewData &&
                viewData.hospital_id &&
                viewData.hospital_id.map((hCode, hindex) => (
                  <Chip
                    key={`hospital_code_${hindex}`}
                    label={`${hCode.hospital_code}`}
                    variant='outlined'
                    // color='primary'

                    className={classes.chipDisplay}
                  ></Chip>
                ))}
            </TableCell>
          </TableRow>
          <TableRow key={`Document_type_row`}>
            <TableCell
              colSpan={4}
              style={{
                borderBottom: 0,
                width: '25%',
                padding: 8,
              }}
              padding={'none'}
            >
              <Typography
                variant='body2'
                style={{
                  padding: 10,
                  fontSize: 14,
                  fontWeight: 500,
                  opacity: '0.5',
                }}
              >
                Documents
              </Typography>
            </TableCell>
          </TableRow>
          <TableRow key={`table_document_list`}>
            <TableCell colSpan={3}>
              <TableComponent
                viewData={viewData}
                type={'VIEW'}
                tableData={documentList}
                columnName={'documentsList'}
                handleEditIconClick={handleEditIconClick}
                handleViewClick={handleViewClick}
                handleRemoveIconClick={handleRemoveIconClick}
                removeFilter={false}
              />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
      {(addConfig === 'edit' || addConfig === 'view') && (
        <DoctypeConfigurationForm
          openDialog={addConfig === 'edit' || addConfig === 'view'}
          setAddConfig={setAddConfig}
          editData={editData}
          setEditData={setEditData}
          documentList={documentList}
          editDocumentData={editDocumentData}
          hospitalCodeList={hospitalCodeList}
          addConfigType={addConfig}
          type={'VIEW'}
        />
      )}
    </Fragment>
  );
}

export default ViewDocumentType;
