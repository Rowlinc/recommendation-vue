export const queryCacheName = {
    college: {
        collegesAndAdmins: 'colleges_admins',
        broadsAndRulesAndNodes: 'broads_rules_nodes',
        broadsAndMajors: 'broads_majors',
        collegesAndMajors: 'colleges_majors'
    },
    broad: {
        broadsAndTeachers: 'broads_teachers', //collegeId
        nodesInBroad: 'nodes_in_broad', //broadId
        rulesInBroad: 'rules_in_broad' //broadId
    },
    teacher: {
        broadsAndMajors: 'broads_majors_of_teacher',//teacherID
    },
    major : {
        studentsInMajor: 'students_in_major',//majorId
    },
    student: {
        rootNodesAndApplies: 'rootnodes_applies',
        docs: 'docs',//applyId
        studentAndAppliesAndDocs: 'student_applies_docs', //studentId
        student: 'student', //studentId
        applyScoreHistories: 'apply_score_histories',//applyId
        sonNodes: 'son_nodes'//rootnodeId
    },
}
