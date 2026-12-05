

const HEADERS = {
    "Content-Type": "application/json",
    "x-api-key": API_KEY
};

let employees = [];


// Departments and designations are local options
const departmentOptions = [
    { id: 1, name: "IT" },
    { id: 2, name: "HR" },
    { id: 3, name: "Finance" },
    { id: 4, name: "Marketing" },
    { id: 5, name: "Management" }
];

const designationOptions = [
    { id: 1, name: "Manager" },
    { id: 2, name: "Software Developer" },
    { id: 3, name: "HR Executive" },
    { id: 4, name: "Accountant" },
    { id: 5, name: "Assistant" }
];


// GET
async function apiGet(path = "") {

    const response = await fetch(API_URL + path, {
        method: "GET",
        headers: HEADERS
    });

    if (!response.ok) {
        throw new Error("Unable to get data from API");
    }

    return await response.json();
}


// POST
async function apiPost(body) {

    const response = await fetch(API_URL, {
        method: "POST",
        headers: HEADERS,
        body: JSON.stringify(body)
    });

    if (!response.ok) {
        throw new Error("Unable to add employee");
    }

    return await response.json();
}


// PUT
async function apiPut(id, body) {

    const response = await fetch(API_URL + "/" + id, {
        method: "PUT",
        headers: HEADERS,
        body: JSON.stringify(body)
    });

    if (!response.ok) {
        throw new Error("Unable to update employee");
    }

    return await response.json();
}


// DELETE
async function apiDelete(id) {

    const response = await fetch(API_URL + "/" + id, {
        method: "DELETE",
        headers: HEADERS
    });

    if (!response.ok) {
        throw new Error("Unable to delete employee");
    }
}

// HELPER FUNCTIONS


function getArray(data) {

    if (Array.isArray(data)) {
        return data;
    }

    if (data && Array.isArray(data.data)) {
        return data.data;
    }

    if (data && Array.isArray(data.result)) {
        return data.result;
    }

    return [];
}


function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function(char) {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return characters[char];
    });
}


function getEmployeeId(employee) {

    return employee.id ?? employee.employeeId;
}


function getDepartmentName(id) {

    const department = departmentOptions.find(function(item) {
        return String(item.id) === String(id);
    });

    return department ? department.name : "-";
}


function getDesignationName(id) {

    const designation = designationOptions.find(function(item) {
        return String(item.id) === String(id);
    });

    return designation ? designation.name : "-";
}
