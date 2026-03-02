import React,{  useState,useEffect} from 'react'
import useApiFetch from '../../hooks/useApiFetch';
import {  Dialog} from '@material-ui/core';
import CloseIcon from '@mui/icons-material/Close';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';



export default function (props) {
    const {open,setChangePriorityDialog}=props
    const apiFetch = useApiFetch();
    const [itemsList,setItemsList]=useState([])
    

  useEffect(()=>{
    open=== true &&
    apiFetch(`/claim/batch?downloaded=true&org=${props.selectInsurer}&limit=25&page_number=1`)
    .then((data)=>{
      setItemsList(data)
      }
    )
    .catch((err)=>{console.log(err)})
  },[open])

  const handleOnDragEnd = (result) => {
    const items = itemsList;
    if (
      result &&
      result.source &&
      result.source.index !== null &&
      result.source.index !== undefined &&
      result.destination &&
      result.destination.index !== null
    ) {
      const [reorderedItem] = items.splice(result.source.index, 1);

      items.splice(result.destination.index, 0, reorderedItem);

     
    }
    setItemsList(items);
    props.setItemsConfirmation(items)
    setChangePriorityDialog(false)
    
  };

  return (
    <>
    <Dialog
    open={open}
    >
        <div style={{display:'flex', padding:'15px',}}>
          <div style={{width:'600px', height:'auto', padding:"20px 30px"}}>
          <h2>Changing priority of the batches</h2>
            <p><b>Note: </b> On changing the batch priority make sure that you only place the batch at the 
              <b>1st position of the list</b>
            </p>
          
            <DragDropContext onDragEnd={handleOnDragEnd}>
            <Droppable droppableId='characters'>
              {(provided) => (
                <div 
                style={{display:"flex", flexDirection:"column",}}
                {...provided.droppableProps}
                ref={provided.innerRef}
                >
                  {itemsList.map((items,index)=>      
                  (
                      <Draggable
                      key={`dragble_${items.id}`}
                      draggableId={`priority_${items.id}`}
                      index={index}
                      >
                        {(provided) =>(
                          <div 
                          ref={provided.innerRef}
                            id={items.id}
                           
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            
                          >
                            <div style={
                            {
                            border:'1px solid',
                            margin:'10px', 
                            padding:"10px", 
                            width:'300px', 
                            textAlign:"center",
                            justifyContent:"center"
                            }
                            }>
                            {items.batchName} 
                            </div>
                           
                          </div>
                        )}

                      </Draggable>
                     )
                     
                    
                  
                    )}
                    {provided.placeholder}

                </div>

              )}
            </Droppable>
                
                  
                
            </DragDropContext>
          

          </div>
          <div style={{cursor:'pointer'}}>
          <CloseIcon  onClick={()=>setChangePriorityDialog(false)}/>
          </div>
          
        </div>

    </Dialog>
    
    </>
  )
}
