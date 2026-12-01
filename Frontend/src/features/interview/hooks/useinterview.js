import {
    getAllInterviewReports,
    getInterviewReportById,
    genrateInterviewReport
} from "../services/interview.api";

import { useContext, useEffect } from "react";
import { InterviewContext } from "../interview.context";
import { useParams } from "react-router";

export const useInterview = () => {
    const context = useContext(InterviewContext);

    // FIX 1: route "/interview/:id" hai, isliye param ka naam `id` hai (`interviewId` nahi)
    const { id } = useParams();

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider");
    }

    const {
        loading,
        setLoading,
        report,
        setReport,
        reports,
        setReports
    } = context;

    const generateReport = async ({
        jobDescription,
        selfDescription,
        resumeFile
    }) => {
        setLoading(true);

        try {
            const response = await genrateInterviewReport({
                jobDescription,
                selfDescription,
                resumeFile
            });

            const newReport = response?.InterviewReport || null;
            setReport(newReport);
            return newReport;

        } catch (error) {
            console.log("Generate Report Error:", error);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const getReportById = async (reportId) => {
        setLoading(true);

        try {
            const response = await getInterviewReportById(reportId);

            const fetchedReport = response?.InterviewReport || null;
            setReport(fetchedReport);
            return fetchedReport;

        } catch (error) {
            console.log("Get Report Error:", error);
            // FIX 2: purani report screen par na rahe
            setReport(null);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const getReports = async () => {
        setLoading(true);

        try {
            const response = await getAllInterviewReports();

            const list = response?.InterviewReports || [];
            setReports(list);
            return list;

        } catch (error) {
            console.log("Get Reports Error:", error);
            return [];
        } finally {
            setLoading(false);
        }
    };

    // URL mein id ho to wo report laao, warna saari reports ki list laao
    useEffect(() => {
        if (id) {
            getReportById(id);
        } else {
            getReports();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    return {
        loading,
        report,
        reports,
        generateReport,
        getReportById,
        getReports
    };
};