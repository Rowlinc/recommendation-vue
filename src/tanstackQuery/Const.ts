export const queryCacheName = {
    college: {
        collegeAndMajors: 'colleges_majors',
        collegeAndAdmins: 'colleges_admins',
        rulesAndNodes: 'rules_nodes',
        broadAndStudentOfTeacher: 'broadAndStudentOfTeacher',
        teachersInBroad: 'teachers_in_broad',
        teachersInCollege: 'teachers_in_college',
        broadsAndRulesAndNodes: 'broads_rules_nodes'
    },
    broad: {
        broadsAndMajors: 'broads_majors', //collegeId
        rulesAndNodes: 'rules_nodes', //broadId
        broadsAndTeachers: 'broads_teachers', //collegeId
        nodesInBroad: 'nodes_in_broad', //broadId
        rulesInBroad: 'rules_in_broad' //broadId
    },
    student: {
        rootNodeAndApply: 'rootNodeAndApply',
        scoreHistory: 'applyScoreHistory',
        doc: 'doc',
        basicMessage: 'userBasicMessage',
        studentApplyAndDocs: 'studentApplyAndDocs',
        studentsInBroad: 'students_in_broad', //broadId
        studentAndAppliesAndDocs: 'student_applies_docs', //studentId
        student: 'student' //studentId
    }
}
