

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


// LOAD DEPARTMENTS


function loadDepartments() {

    const select = document.getElementById("departmentId");

    if (!select) return;

    select.innerHTML = '<option value="">Select Department</option>';

    departmentOptions.forEach(function(department) {

        select.innerHTML += `
            <option value="${department.id}">
                ${department.name}
            </option>
        `;
    });

    const total = document.getElementById("totalDepartments");

    if (total) {
        total.textContent = departmentOptions.length;
    }
}


// LOAD DESIGNATIONS

function loadDesignations() {

    const select = document.getElementById("designationId");

    if (!select) return;

    select.innerHTML = '<option value="">Select Designation</option>';

    designationOptions.forEach(function(designation) {

        select.innerHTML += `
            <option value="${designation.id}">
                ${designation.name}
            </option>
        `;
    });
}


// LOAD EMPLOYEES


async function loadEmployees() {

    const table = document.getElementById("employeeTable");

    if (table) {
        table.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    Loading employees...
                </td>
            </tr>
        `;
    }

    try {

        const data = await apiGet();

        employees = getArray(data);

        displayEmployees(employees);

        updateDashboard();

    } catch (error) {

        console.error("Employee Error:", error);

        if (table) {
            table.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center text-danger">
                        Unable to load employees. Check API connection.
                    </td>
                </tr>
            `;
        }
    }
}


// DISPLAY EMPLOYEES


function displayEmployees(employeeList) {

    const table = document.getElementById("employeeTable");

    if (!table) return;

    table.innerHTML = "";

    if (employeeList.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    No employees found.
                </td>
            </tr>
        `;

        return;
    }


    employeeList.forEach(function(employee) {

        const id = getEmployeeId(employee);

        const name = employee.fullName ?? "";
        const email = employee.email ?? "";
        const phone = employee.phone ?? "";
        const salary = employee.salary ?? 0;

        const department =
            getDepartmentName(employee.departmentId);

        const employeeType =
            employee.employeeType ?? "-";


        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(id)}</td>

            <td>
                <strong>${escapeHTML(name)}</strong>
            </td>

            <td>${escapeHTML(email)}</td>

            <td>${escapeHTML(phone || "-")}</td>

            <td>${escapeHTML(department)}</td>

            <td>${escapeHTML(employeeType)}</td>

            <td>
                Rs. ${Number(salary).toLocaleString("en-US")}
            </td>

            <td>
                <button class="action-btn edit-btn"
                    onclick="editEmployee('${escapeHTML(id)}')"
                    title="Edit">
                    <i class="bi bi-pencil-square"></i>
                </button>

                <button class="action-btn delete-btn"
                    onclick="deleteEmployee('${escapeHTML(id)}')"
                    title="Delete">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        `;

        table.appendChild(row);

    });
}

// DASHBOARD


function updateDashboard() {

    const totalEmployees =
        document.getElementById("totalEmployees");

    if (totalEmployees) {
        totalEmployees.textContent = employees.length;
    }


    const permanentCount = employees.filter(function(employee) {

        return employee.employeeType === "Permanent";

    }).length;


    const permanentElement =
        document.getElementById("permanentEmployees");

    if (permanentElement) {
        permanentElement.textContent = permanentCount;
    }


    displayRecentEmployees();
}


// RECENT EMPLOYEES

function displayRecentEmployees() {

    const table =
        document.getElementById("recentEmployeeTable");

    if (!table) return;

    table.innerHTML = "";

    const recentEmployees = employees.slice(0, 5);

    if (recentEmployees.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="4" class="text-center">
                    No employees available
                </td>
            </tr>
        `;

        return;
    }


    recentEmployees.forEach(function(employee) {

        table.innerHTML += `
            <tr>
                <td>
                    <strong>
                        ${escapeHTML(employee.fullName)}
                    </strong>
                </td>

                <td>${escapeHTML(employee.email)}</td>

                <td>${escapeHTML(employee.phone || "-")}</td>

                <td>${escapeHTML(employee.employeeType || "-")}</td>
            </tr>
        `;

    });
}

// ADD / UPDATE EMPLOYEE

document.getElementById("employeeForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const id =
            document.getElementById("employeeId").value;


        const employee = {

            fullName:
                document.getElementById("fullName").value.trim(),

            email:
                document.getElementById("email").value.trim(),

            phone:
                document.getElementById("phone").value.trim(),

            gender:
                document.getElementById("gender").value,

            dateOfJoining:
                document.getElementById("dateOfJoining").value || null,

            departmentId:
                document.getElementById("departmentId").value
                    ? Number(document.getElementById("departmentId").value)
                    : null,

            designationId:
                document.getElementById("designationId").value
                    ? Number(document.getElementById("designationId").value)
                    : null,

            employeeType:
                document.getElementById("employeeType").value,

            salary:
                document.getElementById("salary").value
                    ? Number(document.getElementById("salary").value)
                    : null
        };


        try {

            if (id) {

                await apiPut(id, employee);

                alert("Employee updated successfully!");

            } else {

                await apiPost(employee);

                alert("Employee added successfully!");

            }


            resetForm();

            await loadEmployees();

            showSection("employees");


        } catch (error) {

            console.error("Save Error:", error);

            alert("Unable to save employee. Please check the API and API key.");

        }

    });


// EDIT EMPLOYEE


async function editEmployee(id) {

    try {

        const data = await apiGet("/" + encodeURIComponent(id));

        let employee = data.data ?? data.result ?? data;

        if (Array.isArray(employee)) {
            employee = employee[0];
        }

        if (!employee || typeof employee !== "object") {
            throw new Error("Employee not found");
        }

        // First open the form
        showSection("addEmployee");

        // Then fill employee details
        document.getElementById("employeeId").value =
            getEmployeeId(employee) ?? id;

        document.getElementById("fullName").value =
            employee.fullName ?? "";

        document.getElementById("email").value =
            employee.email ?? "";

        document.getElementById("phone").value =
            employee.phone ?? "";

        document.getElementById("gender").value =
            employee.gender ?? "";

        document.getElementById("dateOfJoining").value =
            employee.dateOfJoining
                ? employee.dateOfJoining.substring(0, 10)
                : "";

        document.getElementById("employeeType").value =
            employee.employeeType ?? "";

        document.getElementById("salary").value =
            employee.salary ?? "";

        document.getElementById("departmentId").value =
            employee.departmentId ?? "";

        document.getElementById("designationId").value =
            employee.designationId ?? "";

        document.getElementById("formTitle").textContent =
            "Update Employee";

    } catch (error) {

        console.error("Edit Error:", error);

        alert("Unable to get employee details.");

    }
}


// DELETE EMPLOYEE
async function deleteEmployee(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this employee?"
    );

    if (!confirmDelete) {
        return;
    }


    try {

        await apiDelete(id);

        alert("Employee deleted successfully!");

        await loadEmployees();

    } catch (error) {

        console.error("Delete Error:", error);

        alert("Unable to delete employee.");

    }

}


// SEARCH EMPLOYEES

document.getElementById("searchInput")
    .addEventListener("input", function() {

        const searchValue = this.value.toLowerCase();

        const filteredEmployees = employees.filter(function(employee) {

            const name =
                (employee.fullName ?? "").toLowerCase();

            const email =
                (employee.email ?? "").toLowerCase();

            const phone =
                (employee.phone ?? "").toLowerCase();


            return name.includes(searchValue) ||
                   email.includes(searchValue) ||
                   phone.includes(searchValue);

        });

        displayEmployees(filteredEmployees);

    });


// RESET FORM


function resetForm() {

    document.getElementById("employeeForm").reset();

    document.getElementById("employeeId").value = "";

    document.getElementById("formTitle").textContent =
        "Add New Employee";

}

// NAVIGATION

function showSection(sectionId, clickedLink) {

    const sections =
        document.querySelectorAll(".content-section");

    sections.forEach(function(section) {

        section.classList.add("d-none");

    });


    const selectedSection =
        document.getElementById(sectionId);

    if (selectedSection) {
        selectedSection.classList.remove("d-none");
    }


    const links =
        document.querySelectorAll(".sidebar .nav-link");

    links.forEach(function(link) {

        link.classList.remove("active");

    });


    if (clickedLink) {

        clickedLink.classList.add("active");

    } else {

        links.forEach(function(link) {

            const onclick = link.getAttribute("onclick") || "";

            if (onclick.includes(sectionId)) {
                link.classList.add("active");
            }

        });

    }


    if (sectionId === "addEmployee") {

        resetForm();

    }

}



// INITIALIZE APPLICATION


async function initializeApp() {

    loadDepartments();

    loadDesignations();

    await loadEmployees();

}


// Run application
initializeApp();
