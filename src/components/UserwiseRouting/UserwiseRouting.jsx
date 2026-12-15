import React, { useState, useEffect, useContext, useRef } from "react";
import "./UserwiseRouting.css";
import { Shuffle, ChevronDown, ChevronUp } from "lucide-react";
import Endpoints from "../../api/endpoint";
import { AuthContext } from "../../context/AuthContext";

const UserwiseRouting = () => {

    const { userData } = useContext(AuthContext);

    const [selectedType, setSelectedType] = useState("");
    const [userList, setUserList] = useState([]);
    const [selectedUser, setSelectedUser] = useState("");

    const [routingData, setRoutingData] = useState([]);
     const [toastMessage, setToastMessage] = useState("");

    //ADD NEW OUTING STATES
    const [showAddRoutingModal, setShowAddRoutingModal] = useState(false);

    const [senderIds, setSenderIds] = useState([]);
    const [circles, setCircles] = useState([]);
    const [carriers, setCarriers] = useState([]);
    const [groups, setGroups] = useState([]);

    const [selectedSenderId, setSelectedSenderId] = useState("");
    const [selectedCircle, setSelectedCircle] = useState("");
    const [selectedCarrier, setSelectedCarrier] = useState("");
    const [selectedGroup, setSelectedGroup] = useState("");

  const [showEditRoutingModal, setShowEditRoutingModal] = useState(false);
  const [editingRoutingId, setEditingRoutingId] = useState(null);

  const [editSenderId, setEditSenderId] = useState("");
  const [editCircle, setEditCircle] = useState("");
  const [editCarrier, setEditCarrier] = useState("");
  const [editGroup, setEditGroup] = useState("");

  // Inside your component:
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);

  // Find the selected user's object to display their name in the trigger header
  const selectedUserObj = userList.find(
    (user) => String(user.userId) === String(selectedUser)
  );

  // Filter options based on search query
  const filteredUsers = userList.filter((user) =>
    user.userName.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleUserSelect = (userId) => {
    setSelectedUser(userId);
    setIsOpen(false);
    setSearchTerm(""); // Reset search on select

    if (userId) {
      getUserListDataOptions(userId, selectedType);
    } else {
      setRoutingData([]);
    }
  };

  //Show ALL if i get null or UNKNOWN
const getDisplayName = (item) => {
  return item.name === null ||
    item.name === "UNKNOWN" ||
    item.id === 0
    ? "ALL"
    : item.name;
};

  // Sender ID dropdown state & ref
const [isSenderOpen, setIsSenderOpen] = useState(false);
const [senderSearchTerm, setSenderSearchTerm] = useState("");
const senderDropdownRef = useRef(null);

// Group dropdown state & ref
const [isGroupOpen, setIsGroupOpen] = useState(false);
const [groupSearchTerm, setGroupSearchTerm] = useState("");
const groupDropdownRef = useRef(null);

// Selected display objects
const selectedSenderObj = senderIds.find(
  (item) => String(item.id) === String(selectedSenderId)
);
const selectedSenderLabel =
  String(selectedSenderId) === "0"
    ? "ALL"
    : selectedSenderObj
    ? getDisplayName(selectedSenderObj)
    : "-- Select --";

const selectedGroupObj = groups.find(
  (item) => String(item.id) === String(selectedGroup)
);

// Filtered options
const normalizedSenderSearch = senderSearchTerm.toLowerCase().trim();
const showAllOption =
  !normalizedSenderSearch || "all".includes(normalizedSenderSearch);

const filteredSenderIds = senderIds.filter(
  (item) =>
    item.id !== 0 &&
    getDisplayName(item).toLowerCase().includes(normalizedSenderSearch)
);

const filteredGroups = groups.filter((item) =>
  item.name.toLowerCase().includes(groupSearchTerm.toLowerCase().trim())
);

// Close open dropdowns when clicking outside
useEffect(() => {
  const handleClickOutside = (event) => {
    if (
      senderDropdownRef.current &&
      !senderDropdownRef.current.contains(event.target)
    ) {
      setIsSenderOpen(false);
    }

    if (
      groupDropdownRef.current &&
      !groupDropdownRef.current.contains(event.target)
    ) {
      setIsGroupOpen(false);
    }
  };

  if (isSenderOpen || isGroupOpen) {
    document.addEventListener("mousedown", handleClickOutside);
  }

  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, [isSenderOpen, isGroupOpen]);

// Selection handlers
const handleSenderSelect = (senderId) => {
  setSelectedSenderId(senderId);
  setIsSenderOpen(false);
  setSenderSearchTerm("");
};

const handleGroupSelect = (groupId) => {
  setSelectedGroup(groupId);
  setIsGroupOpen(false);
  setGroupSearchTerm("");
};

// Circle dropdown state & ref
const [isCircleOpen, setIsCircleOpen] = useState(false);
const [circleSearchTerm, setCircleSearchTerm] = useState("");
const circleDropdownRef = useRef(null);

// Carrier dropdown state & ref
const [isCarrierOpen, setIsCarrierOpen] = useState(false);
const [carrierSearchTerm, setCarrierSearchTerm] = useState("");
const carrierDropdownRef = useRef(null);

// Selected display objects
const selectedCircleObj = circles.find(
  (item) => String(item.id) === String(selectedCircle)
);

const selectedCarrierObj = carriers.find(
  (item) => String(item.id) === String(selectedCarrier)
);

// Filtered options
const filteredCircles = circles.filter((item) =>
  getDisplayName(item)
    .toLowerCase()
    .includes(circleSearchTerm.toLowerCase().trim())
);

const filteredCarriers = carriers.filter((item) =>
  getDisplayName(item)
    .toLowerCase()
    .includes(carrierSearchTerm.toLowerCase().trim())
);

// Close open dropdowns when clicking outside
useEffect(() => {
  const handleClickOutside = (event) => {
    if (
      circleDropdownRef.current &&
      !circleDropdownRef.current.contains(event.target)
    ) {
      setIsCircleOpen(false);
    }

    if (
      carrierDropdownRef.current &&
      !carrierDropdownRef.current.contains(event.target)
    ) {
      setIsCarrierOpen(false);
    }
  };

  if (isCircleOpen || isCarrierOpen) {
    document.addEventListener("mousedown", handleClickOutside);
  }

  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, [isCircleOpen, isCarrierOpen]);

// Selection handlers
const handleCircleSelect = (circleId) => {
  setSelectedCircle(circleId);
  setIsCircleOpen(false);
  setCircleSearchTerm("");
};

const handleCarrierSelect = (carrierId) => {
  setSelectedCarrier(carrierId);
  setIsCarrierOpen(false);
  setCarrierSearchTerm("");
};

//Select dropdown for edit modal
const [editSenderOpen, setEditSenderOpen] = useState(false);
const [editSenderSearch, setEditSenderSearch] = useState("");
const editSenderRef = useRef(null);

const [editCircleOpen, setEditCircleOpen] = useState(false);
const [editCircleSearch, setEditCircleSearch] = useState("");
const editCircleRef = useRef(null);

const [editCarrierOpen, setEditCarrierOpen] = useState(false);
const [editCarrierSearch, setEditCarrierSearch] = useState("");
const editCarrierRef = useRef(null);

const [editGroupOpen, setEditGroupOpen] = useState(false);
const [editGroupSearch, setEditGroupSearch] = useState("");
const editGroupRef = useRef(null);

// Selected display objects / labels
const selectedEditSenderObj = senderIds.find(
  (item) => String(item.id) === String(editSenderId)
);
const selectedEditSenderLabel =
  String(editSenderId) === "0"
    ? "ALL"
    : selectedEditSenderObj
    ? getDisplayName(selectedEditSenderObj)
    : "-- Select --";

const selectedEditCircleObj = circles.find(
  (item) => String(item.id) === String(editCircle)
);

const selectedEditCarrierObj = carriers.find(
  (item) => String(item.id) === String(editCarrier)
);

const selectedEditGroupObj = groups.find(
  (item) => String(item.id) === String(editGroup)
);

// Filtered options
const normalizedEditSenderSearch = editSenderSearch.toLowerCase().trim();
const showEditAllOption =
  !normalizedEditSenderSearch || "all".includes(normalizedEditSenderSearch);

const filteredEditSenderIds = senderIds.filter(
  (item) =>
    item.id !== 0 &&
    getDisplayName(item).toLowerCase().includes(normalizedEditSenderSearch)
);

const filteredEditCircles = circles.filter((item) =>
  getDisplayName(item)
    .toLowerCase()
    .includes(editCircleSearch.toLowerCase().trim())
);

const filteredEditCarriers = carriers.filter((item) =>
  getDisplayName(item)
    .toLowerCase()
    .includes(editCarrierSearch.toLowerCase().trim())
);

const filteredEditGroups = groups.filter((item) =>
  item.name.toLowerCase().includes(editGroupSearch.toLowerCase().trim())
);

// Helper to close all edit modal dropdowns at once
const closeAllEditDropdowns = () => {
  setEditSenderOpen(false);
  setEditCircleOpen(false);
  setEditCarrierOpen(false);
  setEditGroupOpen(false);
};

// Close open edit dropdowns when clicking outside
useEffect(() => {
  const handleEditClickOutside = (event) => {
    if (editSenderRef.current && !editSenderRef.current.contains(event.target)) {
      setEditSenderOpen(false);
    }
    if (editCircleRef.current && !editCircleRef.current.contains(event.target)) {
      setEditCircleOpen(false);
    }
    if (
      editCarrierRef.current &&
      !editCarrierRef.current.contains(event.target)
    ) {
      setEditCarrierOpen(false);
    }
    if (editGroupRef.current && !editGroupRef.current.contains(event.target)) {
      setEditGroupOpen(false);
    }
  };

  if (
    editSenderOpen ||
    editCircleOpen ||
    editCarrierOpen ||
    editGroupOpen
  ) {
    document.addEventListener("mousedown", handleEditClickOutside);
  }

  return () => {
    document.removeEventListener("mousedown", handleEditClickOutside);
  };
}, [editSenderOpen, editCircleOpen, editCarrierOpen, editGroupOpen]);

// Selection handlers
const handleEditSenderSelect = (senderId) => {
  setEditSenderId(senderId);
  setEditSenderOpen(false);
  setEditSenderSearch("");
};

const handleEditCircleSelect = (circleId) => {
  setEditCircle(circleId);
  setEditCircleOpen(false);
  setEditCircleSearch("");
};

const handleEditCarrierSelect = (carrierId) => {
  setEditCarrier(carrierId);
  setEditCarrierOpen(false);
  setEditCarrierSearch("");
};

const handleEditGroupSelect = (groupId) => {
  setEditGroup(groupId);
  setEditGroupOpen(false);
  setEditGroupSearch("");
};

  //==========API to get Routed Uers=====================
  const getUserwiseMessageType = async (type) => {
  try {
    const response = await fetch(
      `${Endpoints.get(
        "userwiseMessageType"
      )}?type=${encodeURIComponent(type)}`,
      {
        method: "POST",
        headers: {
          Authorization: `${userData.authJwtToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();

    setUserList(data || []);
  } catch (error) {
    console.error(error);
    setUserList([]);
  }
};

//================API to get Routing Data in the Table===================
const getUserListDataOptions = async (userId, type) => {
  try {
    const response = await fetch(
      `${Endpoints.get(
        "userListDataOptions"
      )}?userId=${userId}&type=${type}`,
      {
        method: "POST",
        headers: {
          Authorization: `${userData.authJwtToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();

    setRoutingData(data || []);
  } catch (error) {
    console.error(error);
    setRoutingData([]);
  }
};

//==============Get Infor of new routing API================
const getEditUserRoutingData = async () => {
  try {
    const response = await fetch(
      `${Endpoints.get(
        "editUserRoutingData"
      )}?userId=${selectedUser}&type=${selectedType}`,
      {
        method: "POST",
        headers: {
          Authorization: `${userData.authJwtToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();

    setSenderIds(data.senderIds || []);
    setCircles(data.circles || []);
    setCarriers(data.carriers || []);
    setGroups(data.groups || []);
  } catch (error) {
    console.error(error);
  }
};



const handleTypeChange = (type) => {
  setSelectedType(type);

  // Clear previous selection
  setSelectedUser("");
  setUserList([]);
  setRoutingData([]);

  getUserwiseMessageType(type);
};

//===========To save new user routing API================
const addNewUserRouting = async () => {
  if (
    selectedSenderId === "" ||
    selectedCircle === "" ||
    selectedCarrier === "" ||
    selectedGroup === ""
  ) {
    alert("Please fill all required fields.");
    return;
  }

  try {
    const response = await fetch(
      Endpoints.get("addNewUserRouting"),
      {
        method: "POST",
        headers: {
          Authorization: `${userData.authJwtToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: Number(selectedUser),
          senderId: Number(selectedSenderId),
          circleId: Number(selectedCircle),
          carrierId: Number(selectedCarrier),
          groupId: Number(selectedGroup),
          type: selectedType,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.text();

    setToastMessage(data);

    setTimeout(() => {
      setToastMessage("");
    }, 2000);

    setShowAddRoutingModal(false);

    // Clear modal input fields
    setSelectedSenderId("");
    setSelectedCircle("");
    setSelectedCarrier("");
    setSelectedGroup("");

    // Refresh routing table using the currently selected user and type
    await getUserListDataOptions(selectedUser, selectedType);

  } catch (error) {
    console.error(error);
    alert("Failed to add routing.");
  }
};

//=================Handle edit button===================
const handleEditRouting = async (row) => {
  await getEditUserRoutingData();

  setEditingRoutingId(row.id);

  setEditSenderId(row.senderId ?? 0);

  const circle = circles.find(
    (item) =>
      item.name === row.circleName ||
      (item.name === "UNKNOWN" && row.circleName === "ALL")
  );

  setEditCircle(circle ? circle.id : 0);

  const carrier = carriers.find(
    (item) =>
      item.name === row.carrierName ||
      (item.name === "UNKNOWN" && row.carrierName === "ALL")
  );

  setEditCarrier(carrier ? carrier.id : 0);

  const group = groups.find(
    (item) => item.name === row.groupName
  );

  setEditGroup(group ? group.id : "");

  setShowEditRoutingModal(true);
};


//================Calling API to update user routing=================
const updateUserRouting = async () => {
  if (
    editSenderId === "" ||
    editCircle === "" ||
    editCarrier === "" ||
    editGroup === ""
  ) {
    alert("Please fill all required fields.");
    return;
  }

  try {
    const response = await fetch(
      Endpoints.get("updatedUserRouting"),
      {
        method: "POST",
        headers: {
          Authorization: `${userData.authJwtToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: editingRoutingId,          // Routing row id
          userId: Number(selectedUser),  // Selected user from main screen
          senderId: Number(editSenderId),
          circleId: Number(editCircle),
          carrierId: Number(editCarrier),
          groupId: Number(editGroup),
          type: selectedType,            // trans / promo
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.text();

    // Show success toast
    setToastMessage(data);

    setTimeout(() => {
      setToastMessage("");
    }, 2000);

    // Close modal
    setShowEditRoutingModal(false);

    // Clear edit states
    setEditingRoutingId(null);
    setEditSenderId("");
    setEditCircle("");
    setEditCarrier("");
    setEditGroup("");

    // Refresh routing table
    await getUserListDataOptions(selectedUser, selectedType);
  } catch (error) {
    console.error(error);
    alert("Failed to update routing.");
  }
};


  return (
    <div className="userwise-routing">
       {toastMessage && (
        <div className="toast-message">
            <i className="fa-regular fa-circle-check"></i>
            {toastMessage}
        </div>
        )}
        <div className="userwise-routing-header">
        <h1>Userwise Routing</h1>

        <p>
          Home / Routing Management / Userwise Routing · Per-user Sender ID, circle & carrier 
          routing rules
        </p>
      </div>

      <div className="userwise-filter-card">
        <div className="userwise-filter-row">
          <div className="userwise-field">
            <label>
              Type <span className="mandatory">*</span>
            </label>

           <div className="userwise-radio-box">
            <label className="userwise-radio-item">
                <input
                type="radio"
                name="type"
                checked={selectedType === "trans"}
                onChange={() => handleTypeChange("trans")}
                />
                <span>Trans/Otp</span>
            </label>

            <label className="userwise-radio-item">
                <input
                type="radio"
                name="type"
                checked={selectedType === "promo"}
                onChange={() => handleTypeChange("promo")}
                />
                <span>Promo</span>
            </label>
            </div>
          </div>

        <div className="userwise-field" ref={dropdownRef}>
        <label>
          User List <span className="mandatory">*</span>
        </label>

        <div className="custom-user-dropdown">
          {/* Trigger Header */}
          <button
            type="button"
            className={`dropdown-trigger ${isOpen ? "active" : ""} ${
              !selectedType ? "disabled" : ""
            }`}
            disabled={!selectedType}
            onClick={() => setIsOpen((prev) => !prev)}
          >
            <span className={`trigger-text ${!selectedUserObj ? "placeholder" : ""}`}>
              {selectedUserObj ? selectedUserObj.userName : "-- Select --"}
            </span>
            {isOpen ? (
              <ChevronUp size={16} className="chevron-icon" />
            ) : (
              <ChevronDown size={16} className="chevron-icon" />
            )}
          </button>

          {/* Dropdown Popup Menu */}
          {isOpen && (
            <div className="dropdown-menu">
              {/* Search Input Box */}
              <div className="dropdown-search-container">
                <input
                  type="text"
                  className="dropdown-search-input"
                  placeholder="Search admin..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoFocus
                />
              </div>

              {/* Options List */}
              <div className="dropdown-options-list">
                {/* Default "-- Select --" / Reset Option */}
                <div
                  className={`dropdown-option ${!selectedUser ? "selected" : ""}`}
                  onClick={() => handleUserSelect("")}
                >
                  -- Select --
                </div>

                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <div
                      key={user.userId}
                      className={`dropdown-option ${
                        String(selectedUser) === String(user.userId) ? "selected" : ""
                      }`}
                      onClick={() => handleUserSelect(user.userId)}
                    >
                      {user.userName}
                    </div>
                  ))
                ) : (
                  <div className="dropdown-no-results">No options found</div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
        </div>
      </div>

      {selectedType && selectedUser && (
        <div className="wrap-add-routing-btn">
        <button
            className="add-routing-btn"
            onClick={() => {
            setShowAddRoutingModal(true);
            getEditUserRoutingData();
            }}
        >
            <i className="fa-solid fa-plus"></i>
            Add Routing
        </button>
        </div>
        )}

        {showAddRoutingModal && (
        <div
            className="routing-modal-overlay"
        >
            <div
            className="routing-modal"
            onClick={(e) => e.stopPropagation()}
            >
            <div className="routing-modal-header">
                <h2>Add Routing</h2>

                <button
                className="close-modal-btn"
                onClick={() => setShowAddRoutingModal(false)}
                >
                <i className="fa-solid fa-xmark"></i>
                </button>
            </div>

            <div className="routing-modal-body">

              {/* Sender ID */}
              <div className="routing-modal-field" ref={senderDropdownRef}>
              <label>
                Sender ID <span>*</span>
              </label>

              <div className="custom-user-dropdown">
                <button
                  type="button"
                  className={`dropdown-trigger ${isSenderOpen ? "active" : ""}`}
                  onClick={() => {
                    setIsSenderOpen((prev) => !prev);
                    setIsGroupOpen(false);
                  }}
                >
                  <p
                    className={`trigger-text ${
                      selectedSenderId === "" || selectedSenderId === undefined
                        ? "placeholder"
                        : ""
                    }`}
                  >
                    {selectedSenderLabel}
                  </p>
                  {isSenderOpen ? (
                    <ChevronUp size={16} className="chevron-icon" />
                  ) : (
                    <ChevronDown size={16} className="chevron-icon" />
                  )}
                </button>

                {isSenderOpen && (
                  <div className="dropdown-menu">
                    <div className="dropdown-search-container">
                      <input
                        type="text"
                        className="dropdown-search-input"
                        placeholder="Search sender ID..."
                        value={senderSearchTerm}
                        onChange={(e) => setSenderSearchTerm(e.target.value)}
                        autoFocus
                      />
                    </div>

                    <div className="dropdown-options-list">
                      <div
                        className={`dropdown-option ${
                          selectedSenderId === "" ? "selected" : ""
                        }`}
                        onClick={() => handleSenderSelect("")}
                      >
                        -- Select --
                      </div>

                      {showAllOption && (
                        <div
                          className={`dropdown-option ${
                            String(selectedSenderId) === "0" ? "selected" : ""
                          }`}
                          onClick={() => handleSenderSelect(0)}
                        >
                          ALL
                        </div>
                      )}

                      {filteredSenderIds.length > 0 ? (
                        filteredSenderIds.map((item) => (
                          <div
                            key={item.id}
                            className={`dropdown-option ${
                              String(selectedSenderId) === String(item.id)
                                ? "selected"
                                : ""
                            }`}
                            onClick={() => handleSenderSelect(item.id)}
                          >
                            {getDisplayName(item)}
                          </div>
                        ))
                      ) : (
                        !showAllOption && (
                          <div className="dropdown-no-results">No options found</div>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

                {/* Circle */}
                <div className="routing-modal-field" ref={circleDropdownRef}>
                <label>
                  Circle <span>*</span>
                </label>

                <div className="custom-user-dropdown">
                  <button
                    type="button"
                    className={`dropdown-trigger ${isCircleOpen ? "active" : ""}`}
                    onClick={() => {
                      setIsCircleOpen((prev) => !prev);
                      setIsCarrierOpen(false);
                    }}
                  >
                    <p
                      className={`trigger-text ${!selectedCircleObj ? "placeholder" : ""}`}
                    >
                      {selectedCircleObj ? getDisplayName(selectedCircleObj) : "-- Select --"}
                    </p>
                    {isCircleOpen ? (
                      <ChevronUp size={16} className="chevron-icon" />
                    ) : (
                      <ChevronDown size={16} className="chevron-icon" />
                    )}
                  </button>

                  {isCircleOpen && (
                    <div className="dropdown-menu">
                      <div className="dropdown-search-container">
                        <input
                          type="text"
                          className="dropdown-search-input"
                          placeholder="Search circle..."
                          value={circleSearchTerm}
                          onChange={(e) => setCircleSearchTerm(e.target.value)}
                          autoFocus
                        />
                      </div>

                      <div className="dropdown-options-list">
                        <div
                          className={`dropdown-option ${!selectedCircle ? "selected" : ""}`}
                          onClick={() => handleCircleSelect("")}
                        >
                          -- Select --
                        </div>

                        {filteredCircles.length > 0 ? (
                          filteredCircles.map((item) => (
                            <div
                              key={item.id}
                              className={`dropdown-option ${
                                String(selectedCircle) === String(item.id) ? "selected" : ""
                              }`}
                              onClick={() => handleCircleSelect(item.id)}
                            >
                              {getDisplayName(item)}
                            </div>
                          ))
                        ) : (
                          <div className="dropdown-no-results">No options found</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

               {/* Carrier */}
              <div className="routing-modal-field" ref={carrierDropdownRef}>
                <label>
                  Carrier <span>*</span>
                </label>

                <div className="custom-user-dropdown">
                  <button
                    type="button"
                    className={`dropdown-trigger ${isCarrierOpen ? "active" : ""}`}
                    onClick={() => {
                      setIsCarrierOpen((prev) => !prev);
                      setIsCircleOpen(false);
                    }}
                  >
                    <p
                      className={`trigger-text ${!selectedCarrierObj ? "placeholder" : ""}`}
                    >
                      {selectedCarrierObj ? getDisplayName(selectedCarrierObj) : "-- Select --"}
                    </p>
                    {isCarrierOpen ? (
                      <ChevronUp size={16} className="chevron-icon" />
                    ) : (
                      <ChevronDown size={16} className="chevron-icon" />
                    )}
                  </button>

                  {isCarrierOpen && (
                    <div className="dropdown-menu">
                      <div className="dropdown-search-container">
                        <input
                          type="text"
                          className="dropdown-search-input"
                          placeholder="Search carrier..."
                          value={carrierSearchTerm}
                          onChange={(e) => setCarrierSearchTerm(e.target.value)}
                          autoFocus
                        />
                      </div>

                      <div className="dropdown-options-list">
                        <div
                          className={`dropdown-option ${!selectedCarrier ? "selected" : ""}`}
                          onClick={() => handleCarrierSelect("")}
                        >
                          -- Select --
                        </div>

                        {filteredCarriers.length > 0 ? (
                          filteredCarriers.map((item) => (
                            <div
                              key={item.id}
                              className={`dropdown-option ${
                                String(selectedCarrier) === String(item.id) ? "selected" : ""
                              }`}
                              onClick={() => handleCarrierSelect(item.id)}
                            >
                              {getDisplayName(item)}
                            </div>
                          ))
                        ) : (
                          <div className="dropdown-no-results">No options found</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

                {/* Type */}
                <div className="routing-modal-field">
                <label>Type</label>

                <div className="selected-type-box">
                    <span className={selectedType === "trans" ? "trans-badge" : "promo-badge"}>
                    {selectedType === "trans" ? "Trans/Otp" : "Promo"}
                    </span>
                </div>
                </div>

              {/* Group */}

            <div className="routing-modal-field" ref={groupDropdownRef}>
            <label>
              Group <span>*</span>
            </label>

            <div className="custom-user-dropdown">
              <button
                type="button"
                className={`dropdown-trigger ${isGroupOpen ? "active" : ""}`}
                onClick={() => {
                  setIsGroupOpen((prev) => !prev);
                  setIsSenderOpen(false);
                }}
              >
                <p
                  className={`trigger-text ${!selectedGroupObj ? "placeholder" : ""}`}
                >
                  {selectedGroupObj ? selectedGroupObj.name : "-- Select --"}
                </p>
                {isGroupOpen ? (
                  <ChevronUp size={16} className="chevron-icon" />
                ) : (
                  <ChevronDown size={16} className="chevron-icon" />
                )}
              </button>

              {isGroupOpen && (
                <div className="dropdown-menu">
                  <div className="dropdown-search-container">
                    <input
                      type="text"
                      className="dropdown-search-input"
                      placeholder="Search group..."
                      value={groupSearchTerm}
                      onChange={(e) => setGroupSearchTerm(e.target.value)}
                      autoFocus
                    />
                  </div>

                  <div className="dropdown-options-list">
                    <div
                      className={`dropdown-option ${!selectedGroup ? "selected" : ""}`}
                      onClick={() => handleGroupSelect("")}
                    >
                      -- Select --
                    </div>

                    {filteredGroups.length > 0 ? (
                      filteredGroups.map((item) => (
                        <div
                          key={item.id}
                          className={`dropdown-option ${
                            String(selectedGroup) === String(item.id) ? "selected" : ""
                          }`}
                          onClick={() => handleGroupSelect(item.id)}
                        >
                          {item.name}
                        </div>
                      ))
                    ) : (
                      <div className="dropdown-no-results">No options found</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

            </div>

            <div className="routing-modal-footer">
                <button
                className="cancel-btn"
                onClick={() => setShowAddRoutingModal(false)}
                >
                Cancel
                </button>

                <button
                className="save-btn"
                onClick={addNewUserRouting}
              >
                Save
              </button>
            </div>
            </div>
        </div>
        )}

      {routingData.length === 0 ? (
        <div className="userwise-empty-card">
            <Shuffle size={54} strokeWidth={1.5} />

            <h2>Select a type and user to view routing</h2>

            <p>
            Choose a Type, then pick a user from the list to see that user's
            Sender ID, Circle and Carrier routing rules.
            </p>
        </div>
        ) : (
        <div className="userwise-table-card">
            <table className="userwise-table">
            <thead>
                <tr>
                <th>S.NO</th>
                <th>SENDER ID</th>
                <th>CIRCLE</th>
                <th>CARRIER</th>
                <th>TYPE</th>
                <th>GROUP</th>
                <th>ACTIONS</th>
                </tr>
            </thead>

            <tbody>
                {routingData.map((row, index) => (
                <tr key={row.id}>
                    <td>{index + 1}</td>

                    <td>{row.senderId || "ALL"}</td>

                    <td>
                      {!row.circleName || row.circleName.toUpperCase() === "UNKNOWN"
                        ? "ALL"
                        : row.circleName}
                    </td>

                    <td>
                      {!row.carrierName || row.carrierName.toUpperCase() === "UNKNOWN"
                        ? "ALL"
                        : row.carrierName}
                    </td>

                    <td>
                   <span
                    className={`type-badge ${
                        selectedType === "trans" ? "trans-badge" : "promo-badge"
                    }`}
                    >
                    {selectedType === "trans" ? "Trans/Otp" : "Promo"}
                    </span>
                    </td>

                    <td>{row.groupName}</td>

                    <td>
                   <button
                    className="edit-btn"
                    onClick={() => handleEditRouting(row)}
                  >
                    <i className="fa-regular fa-pen-to-square"></i>
                  </button>
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
             {showEditRoutingModal && (
                  <div className="routing-modal-overlay">
                    <div
                      className="routing-modal"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="routing-modal-header">
                        <h2>Edit Routing</h2>

                        <button
                          className="close-modal-btn"
                          onClick={() => setShowEditRoutingModal(false)}
                        >
                          <i className="fa-solid fa-xmark"></i>
                        </button>
                      </div>

                      <div className="routing-modal-body">

                    {/* Sender ID */}
                    <div className="routing-modal-field" ref={editSenderRef}>
                    <label>
                      Sender ID <span>*</span>
                    </label>

                    <div className="custom-user-dropdown">
                      <button
                        type="button"
                        className={`dropdown-trigger ${editSenderOpen ? "active" : ""}`}
                        onClick={() => {
                          const next = !editSenderOpen;
                          closeAllEditDropdowns();
                          setEditSenderOpen(next);
                        }}
                      >
                        <p
                          className={`trigger-text ${
                            editSenderId === "" || editSenderId === undefined ? "placeholder" : ""
                          }`}
                        >
                          {selectedEditSenderLabel}
                        </p>
                        {editSenderOpen ? (
                          <ChevronUp size={16} className="chevron-icon" />
                        ) : (
                          <ChevronDown size={16} className="chevron-icon" />
                        )}
                      </button>

                      {editSenderOpen && (
                        <div className="dropdown-menu">
                          <div className="dropdown-search-container">
                            <input
                              type="text"
                              className="dropdown-search-input"
                              placeholder="Search sender ID..."
                              value={editSenderSearch}
                              onChange={(e) => setEditSenderSearch(e.target.value)}
                              autoFocus
                            />
                          </div>

                          <div className="dropdown-options-list">
                            <div
                              className={`dropdown-option ${
                                editSenderId === "" ? "selected" : ""
                              }`}
                              onClick={() => handleEditSenderSelect("")}
                            >
                              -- Select --
                            </div>

                            {showEditAllOption && (
                              <div
                                className={`dropdown-option ${
                                  String(editSenderId) === "0" ? "selected" : ""
                                }`}
                                onClick={() => handleEditSenderSelect(0)}
                              >
                                ALL
                              </div>
                            )}

                            {filteredEditSenderIds.length > 0 ? (
                              filteredEditSenderIds.map((item) => (
                                <div
                                  key={item.id}
                                  className={`dropdown-option ${
                                    String(editSenderId) === String(item.id) ? "selected" : ""
                                  }`}
                                  onClick={() => handleEditSenderSelect(item.id)}
                                >
                                  {getDisplayName(item)}
                                </div>
                              ))
                            ) : (
                              !showEditAllOption && (
                                <div className="dropdown-no-results">No options found</div>
                              )
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                    {/* Circle */}
                    <div className="routing-modal-field" ref={editCircleRef}>
                    <label>
                      Circle <span>*</span>
                    </label>

                    <div className="custom-user-dropdown">
                      <button
                        type="button"
                        className={`dropdown-trigger ${editCircleOpen ? "active" : ""}`}
                        onClick={() => {
                          const next = !editCircleOpen;
                          closeAllEditDropdowns();
                          setEditCircleOpen(next);
                        }}
                      >
                        <p
                          className={`trigger-text ${!selectedEditCircleObj ? "placeholder" : ""}`}
                        >
                          {selectedEditCircleObj
                            ? getDisplayName(selectedEditCircleObj)
                            : "-- Select --"}
                        </p>
                        {editCircleOpen ? (
                          <ChevronUp size={16} className="chevron-icon" />
                        ) : (
                          <ChevronDown size={16} className="chevron-icon" />
                        )}
                      </button>

                      {editCircleOpen && (
                        <div className="dropdown-menu">
                          <div className="dropdown-search-container">
                            <input
                              type="text"
                              className="dropdown-search-input"
                              placeholder="Search circle..."
                              value={editCircleSearch}
                              onChange={(e) => setEditCircleSearch(e.target.value)}
                              autoFocus
                            />
                          </div>

                          <div className="dropdown-options-list">
                            <div
                              className={`dropdown-option ${!editCircle ? "selected" : ""}`}
                              onClick={() => handleEditCircleSelect("")}
                            >
                              -- Select --
                            </div>

                            {filteredEditCircles.length > 0 ? (
                              filteredEditCircles.map((item) => (
                                <div
                                  key={item.id}
                                  className={`dropdown-option ${
                                    String(editCircle) === String(item.id) ? "selected" : ""
                                  }`}
                                  onClick={() => handleEditCircleSelect(item.id)}
                                >
                                  {getDisplayName(item)}
                                </div>
                              ))
                            ) : (
                              <div className="dropdown-no-results">No options found</div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                    {/* Carrier */}
                    <div className="routing-modal-field" ref={editCarrierRef}>
                    <label>
                      Carrier <span>*</span>
                    </label>

                    <div className="custom-user-dropdown">
                      <button
                        type="button"
                        className={`dropdown-trigger ${editCarrierOpen ? "active" : ""}`}
                        onClick={() => {
                          const next = !editCarrierOpen;
                          closeAllEditDropdowns();
                          setEditCarrierOpen(next);
                        }}
                      >
                        <p
                          className={`trigger-text ${!selectedEditCarrierObj ? "placeholder" : ""}`}
                        >
                          {selectedEditCarrierObj
                            ? getDisplayName(selectedEditCarrierObj)
                            : "-- Select --"}
                        </p>
                        {editCarrierOpen ? (
                          <ChevronUp size={16} className="chevron-icon" />
                        ) : (
                          <ChevronDown size={16} className="chevron-icon" />
                        )}
                      </button>

                      {editCarrierOpen && (
                        <div className="dropdown-menu">
                          <div className="dropdown-search-container">
                            <input
                              type="text"
                              className="dropdown-search-input"
                              placeholder="Search carrier..."
                              value={editCarrierSearch}
                              onChange={(e) => setEditCarrierSearch(e.target.value)}
                              autoFocus
                            />
                          </div>

                          <div className="dropdown-options-list">
                            <div
                              className={`dropdown-option ${!editCarrier ? "selected" : ""}`}
                              onClick={() => handleEditCarrierSelect("")}
                            >
                              -- Select --
                            </div>

                            {filteredEditCarriers.length > 0 ? (
                              filteredEditCarriers.map((item) => (
                                <div
                                  key={item.id}
                                  className={`dropdown-option ${
                                    String(editCarrier) === String(item.id) ? "selected" : ""
                                  }`}
                                  onClick={() => handleEditCarrierSelect(item.id)}
                                >
                                  {getDisplayName(item)}
                                </div>
                              ))
                            ) : (
                              <div className="dropdown-no-results">No options found</div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                        {/* Type */}
                        <div className="routing-modal-field">
                          <label>Type</label>

                          <div className="selected-type-box">
                            <span
                              className={
                                selectedType === "trans"
                                  ? "trans-badge"
                                  : "promo-badge"
                              }
                            >
                              {selectedType === "trans"
                                ? "Trans/Otp"
                                : "Promo"}
                            </span>
                          </div>
                        </div>

                    {/* Group */}
                    <div className="routing-modal-field" ref={editGroupRef}>
                    <label>
                      Group <span>*</span>
                    </label>

                    <div className="custom-user-dropdown">
                      <button
                        type="button"
                        className={`dropdown-trigger ${editGroupOpen ? "active" : ""}`}
                        onClick={() => {
                          const next = !editGroupOpen;
                          closeAllEditDropdowns();
                          setEditGroupOpen(next);
                        }}
                      >
                        <p
                          className={`trigger-text ${!selectedEditGroupObj ? "placeholder" : ""}`}
                        >
                          {selectedEditGroupObj ? selectedEditGroupObj.name : "-- Select --"}
                        </p>
                        {editGroupOpen ? (
                          <ChevronUp size={16} className="chevron-icon" />
                        ) : (
                          <ChevronDown size={16} className="chevron-icon" />
                        )}
                      </button>

                      {editGroupOpen && (
                        <div className="dropdown-menu">
                          <div className="dropdown-search-container">
                            <input
                              type="text"
                              className="dropdown-search-input"
                              placeholder="Search group..."
                              value={editGroupSearch}
                              onChange={(e) => setEditGroupSearch(e.target.value)}
                              autoFocus
                            />
                          </div>

                          <div className="dropdown-options-list">
                            <div
                              className={`dropdown-option ${!editGroup ? "selected" : ""}`}
                              onClick={() => handleEditGroupSelect("")}
                            >
                              -- Select --
                            </div>

                            {filteredEditGroups.length > 0 ? (
                              filteredEditGroups.map((item) => (
                                <div
                                  key={item.id}
                                  className={`dropdown-option ${
                                    String(editGroup) === String(item.id) ? "selected" : ""
                                  }`}
                                  onClick={() => handleEditGroupSelect(item.id)}
                                >
                                  {item.name}
                                </div>
                              ))
                            ) : (
                              <div className="dropdown-no-results">No options found</div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                      </div>

                      <div className="routing-modal-footer">
                        <button
                          className="cancel-btn"
                          onClick={() => setShowEditRoutingModal(false)}
                        >
                          Cancel
                        </button>

                        <button
                          className="save-btn"
                          onClick={updateUserRouting}
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  </div>
                )}
        </div>
        )}
    </div>
  )
}

export default UserwiseRouting
