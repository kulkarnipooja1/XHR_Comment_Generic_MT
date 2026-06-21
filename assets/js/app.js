const cl = console.log;

const spinner = document.getElementById('spinner');

const commentForm = document.getElementById('commentForm');
const nameControl = document.getElementById('name');
const emailControl = document.getElementById('email');
const bodyControl = document.getElementById('body');

const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');

const commentContainer = document.getElementById('commentContainer');

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const COMMENT_URL = `${BASE_URL}/comments`;

function snackbar(msg, icon){
Swal.fire({
title: msg,
icon: icon,
timer: 2500,
showConfirmButton: false
});
}

function makeApiCall(methodName, API_URL, body = null, successCb, errorCb){

spinner.classList.remove('d-none');
body = body ? JSON.stringify(body) : null;

let xhr = new XMLHttpRequest();
xhr.open(methodName, API_URL, true);
xhr.setRequestHeader('Content-Type','application/json');
xhr.send(body);
xhr.onload = function(){

    if(xhr.status >= 200 && xhr.status <= 299){

        let res = xhr.response ? JSON.parse(xhr.response): null;
        if(methodName === 'GET' && Array.isArray(res)){
            successCb( res.slice(0,20).reverse());
        }else if(methodName === 'GET'){
            successCb(res);
        }else if(methodName === 'POST'){
            let obj = {...JSON.parse(body), id : res.id};
               successCb(obj);
        }else if(methodName === 'PATCH' || methodName === 'PUT'){
            successCb( JSON.parse(body));
        }else{
            successCb();
        }
    }else{
        errorCb(`Error ${xhr.status}`,'error');
    }
    spinner.classList.add('d-none');
};

xhr.onerror = function(){

    spinner.classList.add('d-none');
    errorCb('Network Error', 'error');
};
}

function createCommentCards(arr){

let result = '';

arr.forEach(comment => {
    result += `
    <div class="col-md-3 mb-3" id="${comment.id}">
        <div class="card h-100">

            <div class="card-header">
                <h5 class="commentName mb-0" title="${comment.name}">
                    ${comment.name}
                </h5>
            </div>

            <div class="card-body">

                <p>
                    <strong>Email :</strong>
                    <span class="commentEmail">
                        ${comment.email}
                    </span>
                </p>

                <p class="commentBody">
                    ${comment.body}
                </p>

            </div>

            <div class="card-footer d-flex justify-content-between">

                <button
                    onclick="onEdit(this)"
                    class="btn btn-sm btn-outline-primary">
                    Edit
                </button>

                <button
                    onclick="onRemove(this)"
                    class="btn btn-sm btn-outline-danger">
                    Remove
                </button>

            </div>

        </div>
    </div>`;
});

commentContainer.innerHTML = result;
}

function fetchComments(){
	
  makeApiCall( 'GET', COMMENT_URL, null, createCommentCards, snackbar);
}

function onCommentSubmit(e){
    e.preventDefault();

    let COMMENT_OBJ = {

         name : nameControl.value,
         email : emailControl.value,
         body : bodyControl.value,
        postId : 1
   };

makeApiCall('POST', COMMENT_URL, COMMENT_OBJ, createSingleComment, snackbar);
}

function createSingleComment(res){

    let col = document.createElement('div');
    col.className = 'col-md-3 mb-3';
    col.id = res.id;

   col.innerHTML = `
       <div class="card h-100">

           <div class="card-header">
            <h5 class="commentName mb-0" title="${res.name}">
                ${res.name}
            </h5>
          </div>

          <div class="card-body">
            <p>
                <strong>Email :</strong>
                <span class="commentEmail">
                    ${res.email}
                </span>
            </p>

            <p class="commentBody">
                ${res.body}
            </p>

        </div>

        <div class="card-footer d-flex justify-content-between">

            <button
                onclick="onEdit(this)"
                class="btn btn-sm btn-outline-primary">
                Edit
            </button>

            <button
                onclick="onRemove(this)"
                class="btn btn-sm btn-outline-danger">
                Remove
            </button>

        </div>

    </div>`

     commentContainer.prepend(col);
    commentForm.reset();
    snackbar('Comment Added Successfully','success');
}

function patchDataInForm(res){

       nameControl.value = res.name;
       emailControl.value = res.email;
       bodyControl.value = res.body;

       addBtn.classList.add('d-none');
        updateBtn.classList.remove('d-none');

       commentForm.scrollIntoView({
       behavior : 'smooth',
       block : 'start'
	});
}

function onEdit(ele){

     let EDIT_ID = ele.closest('.col-md-3').id;
     localStorage.setItem('EDIT_ID', EDIT_ID);
     let EDIT_URL = `${COMMENT_URL}/${EDIT_ID}`;

    makeApiCall('GET', EDIT_URL, null, patchDataInForm, snackbar);
}

function updateCommentCard(UPDATE_OBJ){

    let card = document.getElementById( UPDATE_OBJ.id);
    card.querySelector('.commentName').innerText = UPDATE_OBJ.name;
   card.querySelector('.commentEmail').innerText = UPDATE_OBJ.email;
   card.querySelector('.commentBody').innerText = UPDATE_OBJ.body;

    commentForm.reset();
   updateBtn.classList.add('d-none');
   addBtn.classList.remove('d-none');

   snackbar('Comment Updated Successfully','success');
   
   setTimeout(() => {

        card.scrollIntoView({
            behavior : 'smooth',
            block : 'center'
        });

    }, 300);
}

function onCommentUpdate(){

    let UPDATE_ID = localStorage.getItem('EDIT_ID');
    let UPDATE_URL =`${COMMENT_URL}/${UPDATE_ID}`;

   let UPDATE_OBJ = {

    id : UPDATE_ID,
    name : nameControl.value,
    email : emailControl.value,
    body : bodyControl.value
};

makeApiCall('PATCH', UPDATE_URL, UPDATE_OBJ, updateCommentCard, snackbar);
}

function removeCallback(){

   let REMOVE_ID = localStorage.getItem('REMOVE_ID'); 
  document.getElementById(REMOVE_ID).remove();
   snackbar('Comment Deleted Successfully','success');
}

function onRemove(ele){

     let REMOVE_ID = ele.closest('.col-md-3').id;
     localStorage.setItem('REMOVE_ID', REMOVE_ID);

Swal.fire({

    title : 'Are you sure?',
    text : 'Do you want to delete this comment?',
    icon : 'warning',
    showCancelButton : true,
    confirmButtonText : 'Yes Delete'

}).then(result => {

    if(result.isConfirmed){
        let REMOVE_URL = `${COMMENT_URL}/${REMOVE_ID}`;
        makeApiCall('DELETE',REMOVE_URL, null, removeCallback, snackbar);
    }
});
}

fetchComments();
commentForm.addEventListener('submit',onCommentSubmit);
updateBtn.addEventListener('click', onCommentUpdate);
