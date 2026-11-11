console.log("contact.js running");

// get all the references to the inputs in an object, see how it goes
// yeah this worked, but it's of pretty limited value, not really worth it

const contactname = document.getElementById("contact-name");
// nickname is the honey pot, which I don't think we're using anymore
// const contactnickname = document.getElementById("contact-nickname");
const contactemail = document.getElementById("contact-email");
const contactmessage = document.getElementById("contact-message");
const contactsubmit = document.getElementById("contact-submit");
const contactform = document.getElementById("contact-form");
const contactsuccess = document.getElementById("contact-success");

// new for day eight, onclicks for the parent divs of the inputs and textarea
// to focus the inputs if user clicks anywhere near them
const inputParents = document.querySelectorAll(".input-and-label, .textarea-and-label");
// console.log("inputParents", inputParents);
for (const inputParent of inputParents) {
	inputParent.addEventListener("click", focusInput);
}

// temporary testing buttons
/*
const fadeinbutton = document.getElementById("fadeinbutton");
const fadeoutbutton = document.getElementById("fadeoutbutton");
fadeinbutton.addEventListener("click", () => {
	console.log("fade in");
	setVisible(contactsuccess, true);
});
fadeoutbutton.addEventListener("click", () => {
	console.log("fade out");
	setVisible(contactsuccess, false);
});
*/

// transitionend event listener for the submit button
// so we can show the success message in its place

contactsubmit.addEventListener("transitionend", (e) => {
	console.log("submit button transition ended", e.propertyName);
	if (e.propertyName == "opacity" || e.propertyName == "visibility") {
		// show the success message
		setVisible(contactsuccess, true);
	}
});
function focusInput() {
	// NB we can't use event.target here because that's the element that was clicked
	// what we want is the element that triggered the event (inputParent) so we need 'this'
	// console.log("this:", this);
	const targetInput = this.querySelector("input, textarea");
	targetInput.focus();
	// console.log("focusInput targetInput", targetInput);
}

// new for day eight, let's have a var for the submit button text
// when user submits form the text dispappears and is replaced by a waiting animation (displayLoading())
const contactsubmittext = contactsubmit.textContent;

// recaptcha callback was here - moved back to inline in head

// just do inputsStatus manually for now
// const inputnames = ["contactname", "contactemail", "contactmessage", "contactrecaptcha"];
// no need to validate recaptcha now that we're using v2 invisible
const inputnames = ["contactname", "contactemail", "contactmessage"];
// const inputnames = ["contactname", "contactemail", "contactmessage"];
const inputsStatus = {};

inputnames.forEach((n) => {
	inputsStatus[n] = {
		valid: false,
		errormsg: "",
	};
});

// exception is contactname which is not a required field
// so we need to set contactname valid to true manually so it can be valid even if it's empty and untouched
inputsStatus.contactname.valid = true;
// console.log("contactname.valid:", inputsStatus.contactname.valid);

// tracks whether the form has been changed
// to allow on blur validation
// don't want to validate if user is just tabbing through
// only if they've started filling in the form
// this is set to true on form change event
let allowblurvalidate = false;

// the recaptcha response token
let recaptchaResponse = "";

// eventlistener for change, to activate blur validation (and also, new for dayeight, add the disable class to the submit button)
contactform.addEventListener("change", () => {
	// console.log('contact form change!');
	allowblurvalidate = true;
});

// eventlistener for input focusouts/ blurs
// callback function is a dedicated function that takes the event
// and calls validateInput with the appropriate argument
contactform.addEventListener("focusout", focusEventHandler);

// eventlistener for submit

// don't need this for the time being
// don't think we even need the  prevent default here, the recaptcha callback will handle everything
// don't think the form is even submitting

// i think we'll need it now we're programmatically executing the recaptcha challenge
contactform.addEventListener("submit", (e) => {
	// console.log("submitted");
	e.preventDefault();
	// don't need an argument with validateForm anymore
	// it's only ever called by the submit event
	// validateForm('submit');

	console.log("Submit event fired");
	// submitForm();

	if (validateForm() === true) {
		console.log("Form validated. LFG.");
		// displayLoading();
		// pass the token into fetchform because previously the token was set in the fetch
		// after the recaptcha callback (verifyRecaptcha) sets recaptchaResponse to the token
		// fetchForm(token);
		// execute the recaptcha
		console.log("executing the recaptcha");
		grecaptcha.execute();
	} else {
		console.log("Form didn't validate. Go figure.");
		console.log("NOT executing the recaptcha");
	}
});

// little function to remove hyphen from input names (e.target.name)
// so we can keep the const names as a different naming format (i.e. not hyphenated!)
// at the moment it's only used by focusEventHandler but might come in handy

function removeHyphen(str) {
	// const splitstr = str.split('-');
	// const newstr = splitstr.join('');
	// return newstr;
	return str.split("-").join("");
}

// to get the input id from the inputnames string
// prefix will always be "contact"
function addHyphen(input, prefix) {
	const suffix = input.substring(prefix.length, input.length);
	const id = prefix + "-" + suffix;
	console.log("addHyphen id:", id);
	return id;
}

function focusEventHandler(e) {
	// console.log("focusEventHandler", e);

	// exit the function if allowblurvalidate isn't true
	if (!allowblurvalidate) return;

	// check the event target, if it's input or textarea we want it
	if (e.target.nodeName == "INPUT" || e.target.nodeName == "TEXTAREA") {
		const input = removeHyphen(e.target.name);

		// console.log('input: ' + input);
		// call the input validater function
		validateInput(input);
	}
}

// function to check if all the inputs are valid
// returns false if there are any instances of 'valid: false' in the inputsStatus obj
function checkInputsValid() {
	for (const key in inputsStatus) {
		// skip loop if the property is from prototype
		if (!inputsStatus.hasOwnProperty(key)) continue;
		const obj = inputsStatus[key];
		if (obj.valid === false) {
			console.log("returning false because: " + key);
			return false;
		}
	}

	return true;
}

// function to check if any of the inputs have active error messages
// NB this returns TRUE if there ARE errors, FALSE if no errors
function checkInputErrors() {
	for (const key in inputsStatus) {
		// skip loop if the property is from prototype
		if (!inputsStatus.hasOwnProperty(key)) continue;
		const obj = inputsStatus[key];
		if (obj.errormsg.length > 0) {
			console.log("disablesubmit ran and checked input errors, which returned false because: " + key);
			return true;
		}
	}

	return false;
}

function submitForm(token) {
	console.log("SubmitForm function running, hopefully from the callback! Token is ", token);

	// we don't need to validate the form here bc it gets validated by the submit button click event cb function
	// the cb function executes the recaptcha if validateForm returns true
	// and the recaptcha runs onSubmit with the token when once the challenge is complete
	// onSubmit just passes the token into the submitForm function call

	// it's convoluted because the recaptcha cb (onSubmit) has to be inline i.e. in contact.astro not here in contact.js
	// it'll probably work with this as the cb tbh, but let's get it working first!

	displayLoading();
	// pass the token into fetchform because previously the token was set in the fetch
	// after the recaptcha callback (verifyRecaptcha) sets recaptchaResponse to the token
	fetchForm(token);

	// disable the inputs
	disableInputs(inputnames);
}

// validates the whole form
// doesn't take any parameters anymore as
// it's only ever called by the submitForm function
function validateForm() {
	console.log("validating form");

	// check all the inputs
	// this is will update the 'valid' and 'errormsg' properties for each input
	// so if there are any errors / invalid inputs, checkInputsValid() will return false and this function will return false
	// if not it'll return true
	inputnames.forEach((n) => validateInput(n));

	// ============= submit ===========================

	// send the form if all the inputs are valid and formValidate was called from submit (input === 'submit')
	if (checkInputsValid() === true) {
		// console.log('Fetching form because formvalid is ' + formvalid);
		// console.log('and honeypot value length is ' + contactnickname.value.length);

		// displayLoading is only called once, but might be useful
		// elsewhere so keep it as named function
		return true;
	}
	// console.log('Not fetching form');
	// see https://stackoverflow.com/questions/16861325/honeypot-implementation
	return false;
}

// right, gonna try a separate function for the blur validation
function validateInput(input) {
	console.log("validating input with input: " + input);

	let errorMsg = "";
	// let invalidInput;

	switch (input) {
		// ==================== name ==========================
		case "contactname":
			// name not required, still needs check for maxlength though

			// NB there's a validateInput for name in verifyRecaptcha
			// just in case it doesn't get validated by a focusEvent

			/*
        if (contactname.value === '' || contactname == null) {
          errorMessage('contact', 'name', 'Name is required');
        }
        */

			// check for maxlength
			// input maxlength is limiting the inout to 50, but leave the check here for good measure
			errorMsg = contactname.value.length > 50 ? "No more than 50 characters for your name, please!" : "";
			// invalidInput = contactname;
			break;

		// ==================== email ==========================
		case "contactemail":
			if (contactemail.value === "" || contactemail == null) {
				errorMsg = "Please enter your email address";
			}

			// if email field isn't empty, check it's vaguely email-like
			// think the simplest pattern to .test is /^\S+@\S+$/
			const r = /^\S+@\S+$/;
			if (contactemail.value !== "" && r.test(contactemail.value) !== true) {
				// errorMsg = "Please provide a properly formatted email address";
				errorMsg = "Please enter a valid email address";
			}

			// check for maxlength
			if (contactemail.value.length > 320) {
				errorMsg = "Email address cannot be more than 254 characters.";
			}

			// invalidInput = contactemail;

			break;

		// ==================== message ==========================
		case "contactmessage":
			if (contactmessage.value === "" || contactmessage == null) {
				errorMsg = "Please enter a message";
			}

			// check for maxlength
			if (contactmessage.value.length > 6000) {
				errorMsg = "Message cannot be more than 6000 characters, sorry!";
			}

			// invalidInput = contactmessage;

			break;

		// ==================== recaptcha ==========================
		case "contactrecaptcha":
			// the recaptcha widget callback sets recaptcha response
			// so we know its value is either the token or ''
			// console.log(recaptchaResponse);

			errorMsg = recaptchaResponse.length === 0 ? "Please confirm that you're not a robot!" : "";
	}

	// do the error message
	errorMessage(input, errorMsg);
	// adds or removes an invalid class on the input / textarea, depending if there's an error message
	highlightField(input, errorMsg.length > 0);

	// update the relevant entries in inputsStatus
	inputsStatus[input].valid = errorMsg.length > 0 ? false : true;
	console.log("updating valid:", inputsStatus[input].valid);
	console.log("updating error message with:", errorMsg);
	inputsStatus[input].errormsg = errorMsg;

	// always check if it's ok to enable the submit button

	/*
	if (checkInputsValid() === true) {
		console.log("Form is good to go");
		disableSubmit(false);
	} else {
		// in case anything's changed since last validateinput
		console.log("Form is bad");
		disableSubmit(true);
	}
	*/

	// I think I want to link the submit button disabling to the error message
	// i.e. the submit button is only disabled if there are active error messages
	// not just if the form is good to go (because this includes the recaptcha)

	// if there are no error messages enable the submit, if there are, then disable the submit
	// NB checkInputErrors returns TRUE if there ARE errors, FALSE if no errors

	disableSubmit(checkInputErrors());
}

function errorMessage(input, text) {
	// console.log('errorMessage function for ' + form + '-' + input + '-error');

	// get a reference to the errormessage element
	// we're looking for the span with class 'contact-error-content' INSIDE the div with id 'contact-{input}-error'
	const errorElement = document.querySelector("#" + input + "-error .contact-error-content");

	// new for day eight, get a reference to the accessible visually hidden error message inside the label
	// think I must have have forgotten to do this originally, oops
	const errorElementHidden = document.querySelector("#" + input + "-error-hidden");

	// template literal version
	// const errorElement = document.querySelector(`#${form}-${input}-error .contact-error-content`);

	// set the hidden error message
	errorElementHidden.textContent = text;

	// set the visual error message
	// if errormessage is blank (i.e. input has passed validation)
	// we don't need to update, just hide the errormessage, otherwise
	// message will just disappear rather than transition
	// the error message will still get updated in the inputsStatus obj
	// and in the accessible sr-only error (inside the label)
	if (text.length > 0) {
		errorElement.textContent = text;
		errorElement.classList.add("show");
	} else {
		errorElement.classList.remove("show");
	}
	// console.log(targetElement);
}

function highlightField(input, err) {
	// traversing the dom again, even though I'm sure there's a better way
	// 7 being the length of "contact" - we're trying to find what's after contact
	// e.g. contactNAME, contactEMAIL
	const id = addHyphen(input, "contact");
	// console.log("id:", id);
	const targetField = document.getElementById(id);
	console.log("targetField:", targetField);
	if (err) {
		targetField.classList.add("invalid-input");
	} else {
		targetField.classList.remove("invalid-input");
	}
}

// try as async await
// https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous/Promises#async_and_await
async function fetchForm(token) {
	// add the input values to the object
	const contactObj = {
		name: contactname.value,
		email: contactemail.value,
		msg: contactmessage.value,
		// the recaptcha token
		token: token,
	};

	console.log("Doing the fetch function", contactObj);

	// temp stuff for testing -------------------------------------
	/*
	// remove the loading animation
	document.getElementById("loading-div").remove();

	// unfocus the submit button
	contactsubmit.blur();

	// hide the submit button
	setVisible(contactsubmit, false);
	// -------------------------------------------
	*/

	try {
		// await the fetch
		const fetchResponse = await fetch("/php/contact_process.php", {
			method: "post",
			body: JSON.stringify(contactObj),
			headers: {
				"Content-Type": "application/json",
			},
		});

		if (!fetchResponse.ok) {
			throw new Error(`HTTP error: ${fetchResponse.status}`);
		}

		// wait for the response.text() call to be settled
		const text = await fetchResponse.text();

		// console.log(`Fetch response: ${text}`);

		// following was named function (successMessage();)
		// but it was only called once and is just two other function calls

		console.log("Fetch was successful I guess", text);

		// remove the loading animation
		document.getElementById("loading-div").remove();

		// unfocus the submit button
		contactsubmit.blur();

		// hide the submit button
		setVisible(contactsubmit, false);

		// show the success message
		// don't do this here, it needs to happen after the submit button has gone
		// honestly, tried it, it looks weird
		// do the transitionend thing (contactsubmit.addEventListener("click", basically setVisible if the event propertyName is right))
		// setVisible(contactsuccess, true);
	} catch (error) {
		// do something with the error
		console.error(`Could not do the fetch: ${error}`);
	}
}

// don't think we need this anymore bc we're programmatically executing the recaptcha once all validation is done
function verifyRecaptcha(token) {
	console.log("verify recaptcha");
	recaptchaResponse = token;

	// right gonna try this as part of the validation!
	validateInput("contactrecaptcha");

	// also validate the name input here as well
	// in case it's never been focusouted
	// if it doesn't get validated the submit button won't activate

	// this is not the place to do this!!
	// don't need to do this here because validateForm() executes a foreach that runs validateInput(n) for all the inputs
	// validateInput("contactname");
}

// for when the recaptcha expires - see html attribute data-expired-callback="handleCaptchaExpired"
// don't think we need this anymore bc we're programmatically executing the recaptcha once all validation is done
// but maybe consider it in the future so user can submit multiple messages?
function recaptchaExpired() {
	// console.log('recaptcha expired!');
	recaptchaResponse = "";

	// right gonna try this as part of the validation!
	validateInput("contactrecaptcha");

	// might need to do these here

	// if form has submitted sucessfully, but recaptcha is expired,
	// hide the success message
	setVisible(contactsuccess, false);

	// reset the submit button
	contactsubmit.textContent = contactsubmittext;

	// validateInput will have taken care of this
	// disableSubmit(true);

	// show the submit button (needed if form had already been submitted
	// successfully - b/c that shows the success message and hides the submit button)
	setVisible(contactsubmit, true);
}

// resetForm was the callback for the recaptcha expire
// now using recaptchaExpired() above
/*
function resetForm() {

  console.log('verification expired!')
  // reset recaptcha response
  recaptchaResponse = '';

  // hide the success message
  setVisible(contactsuccess, false);
  
  // reset the submit button
  contactsubmit.textContent = 'Send Message';

  disableSubmit(true);
  // show the submit button
  setVisible(contactsubmit, true);

}
*/

// disable the inputs on submitting form
function disableInputs(inputs) {
	for (const input of inputs) {
		document.getElementById(addHyphen(input, "contact")).disabled = true;
	}
}

// when fetch starts (when submit passes all the validation)
function displayLoading() {
	// change the submit button textcontent
	// and clear the loadingDiv child node

	contactsubmit.textContent = "";
	// temp
	// contactsubmit.textContent = "LOADING YEAH?";

	const loadingDiv = document.createElement("div");
	loadingDiv.id = "loading-div";
	loadingDiv.classList.add("loading");
	contactsubmit.appendChild(loadingDiv);

	// console.log('building the loadingDiv');
}

function disableSubmit(disable) {
	// console.log("disable submit", disable);

	// apparently disabling buttons in html or javascript is bad for accessibility
	// see: https://gomakethings.com/articles/dont-disable-buttons/
	// so let's just use styles to indicate that the submit button is ready to be clicked

	/*
	// disable the button
	contactsubmit.disabled = disable;
	// update the aria
	contactsubmit.ariaDisabled = disable;
	*/

	if (disable === true) {
		// add the class
		if (!contactsubmit.classList.contains("disabled")) {
			contactsubmit.classList.add("disabled");
		}
	} else {
		if (contactsubmit.classList.contains("disabled")) {
			contactsubmit.classList.remove("disabled");
		}
	}
}

function setVisible(element, visible) {
	const dataVisible = visible ? true : false;
	const ariaHidden = visible ? false : true;

	element.setAttribute("data-visible", dataVisible);
	element.setAttribute("aria-hidden", ariaHidden);

	// the fadein / fadeout utility classes (in global.css) sets both visibility and opacity

	if (visible) {
		element.classList.add("fadein");
	} else {
		element.classList.add("fadeout");
	}
}
