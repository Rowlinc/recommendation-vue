export const queryCacheName = {
    college: {
        collegeAndMajors: 'colleges_majors',
        collegeAndAdmins: 'colleges_admins',
        rulesAndNodes: 'rules_nodes',
        broadAndStudentOfTeacher: 'broadAndStudentOfTeacher',
        teachersInBroad: 'teachers_in_broad',
        teachersInCollege: 'teachers_in_college',
        broadsAndRulesAndNodes: 'broads_rules_nodes',
        broadsAndMajors: 'broads_majors', //collegeId
    },
    broad: {
        rulesAndNodes: 'rules_nodes', //broadId
        broadsAndTeachers: 'broads_teachers', //collegeId
        nodesInBroad: 'nodes_in_broad', //broadId
        rulesInBroad: 'rules_in_broad' //broadId
    },
    teacher: {
        broadsAndMajors: 'broads_majors_of_teacher',//teacherID
    },
    student: {
        rootNodeAndApply: 'rootNodeAndApply',
        scoreHistory: 'applyScoreHistory',
        doc: 'doc',
        basicMessage: 'userBasicMessage',
        studentApplyAndDocs: 'studentApplyAndDocs',
        studentsInBroad: 'students_in_broad', //broadId
        studentsInMajor: 'students_in_major',//majorId
        studentAndAppliesAndDocs: 'student_applies_docs', //studentId
        student: 'student' //studentId
    }
}
