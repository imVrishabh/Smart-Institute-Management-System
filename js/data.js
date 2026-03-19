// data.js - Mock data structures for the Smart Institution Management System

const institutionData = {
    "University": {
        "Rungta International skills university Bhilai": {
            "AIML": [
                { name: "Dr. Padmawati", role: "HOD AIML", location: "B Block, 2nd Floor, Room SB19", directions: "Head to B Block, take stairs/elevator to 2nd Floor, look for Room SB19." }
            ],
            "Administration": [
                { name: "Sourabh Rungta", role: "Chancellor", location: "Room FA13", directions: "Go to Administration block, Room FA13." }
            ]
        },
        "Shri Shankaracharya Technical Campus": {
            "E-Cell / EE Block": [
                { name: "Achala Jain", role: "E-Cell Head", location: "EE Block", directions: "Proceed to EE Block." },
                { name: "Roshini Mam", role: "HOD", location: "EE Block", directions: "Proceed to EE Block." }
            ],
            "CSE Department": [
                { name: "Abha Chouby", role: "HOD CSE", location: "CSE Block", directions: "Proceed to CSE Block." }
            ],
            "Administration": [
                { name: "P. B. Deshmukh", role: "Director", location: "Admin Block", directions: "Go to the main Admin Block." },
                { name: "I. P. Mishra", role: "Chairman", location: "Admin Block", directions: "Go to the main Admin Block." }
            ],
            "B Block": [
                { name: "Ajay Verma", role: "HOD", location: "B Block", directions: "Proceed to B Block." }
            ]
        }
    },
    "Hospital": {
        "Hi-Tech Superspeciality Hospital": {
            "Neurospine": [
                { name: "Dr. Deepak Bansal", role: "Neurospine Surgeon", location: "Room 02", directions: "Go to Neurospine department, Room 02." }
            ]
        },
        "Mittal Bhilai Hospital": {
            "Oncology": [
                { name: "Dr. Suman Mittal", role: "Oncologist", location: "Room 08", directions: "Go to Oncology department, Room 08." }
            ]
        },
        "Pulse Hospital": {
            "Plastic Surgery": [
                { name: "Dr. Vishwamitra", role: "Plastic Surgeon", location: "Not Specified", directions: "Please check at main reception for specific room." }
            ]
        },
        "B. M. Shah Hospital": {
            "Pediatrics": [
                { name: "Dr. Sunil Nema", role: "Pediatrics", location: "Not Specified", directions: "Please check at main reception for specific room." }
            ]
        }
    }
};

// Initial Mock Complaints
let complaintsData = [
    {
        id: 1,
        type: "waste",
        location: "CS Dept, 2nd Floor corridor",
        desc: "Trash bins overflowing since morning.",
        status: "pending", // pending, inprogress, completed
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        image: null
    },
    {
        id: 2,
        type: "toilet",
        location: "Main Building, Ground Floor Restroom",
        desc: "Water leaking from the sink.",
        status: "inprogress",
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        image: null
    },
    {
        id: 3,
        type: "maintenance",
        location: "Library, North Wing",
        desc: "AC not cooling properly.",
        status: "completed",
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        image: null
    },
    {
        id: 4,
        type: "waste",
        location: "Cafeteria",
        desc: "Spilled food needs cleaning.",
        status: "pending",
        timestamp: new Date().toISOString(),
        image: null
    }
];

function getRelativeTime(isoString) {
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    const diff = new Date(isoString).getTime() - new Date().getTime();
    const diffDays = Math.round(diff / (1000 * 60 * 60 * 24));
    const diffHours = Math.round(diff / (1000 * 60 * 60));
    const diffMinutes = Math.round(diff / (1000 * 60));

    if (Math.abs(diffDays) > 0) {
        return rtf.format(diffDays, 'day');
    } else if (Math.abs(diffHours) > 0) {
        return rtf.format(diffHours, 'hour');
    } else if (Math.abs(diffMinutes) > 0) {
        return rtf.format(diffMinutes, 'minute');
    } else {
        return 'Just now';
    }
}
