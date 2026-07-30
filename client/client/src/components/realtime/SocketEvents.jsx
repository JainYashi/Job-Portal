import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { socket } from "../../socket/socket";

const SocketEvents = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    console.log("✅ Global SocketEvents mounted");

    const handleNotification = (payload) => {
     
      queryClient.invalidateQueries({
        queryKey: ["allNotifications"],
      });

      queryClient.invalidateQueries({
        queryKey: ["notifications", "unread"],
      });
    };

    const handleApplicationUpdate = (payload) => {
      
      queryClient.invalidateQueries({
        queryKey: ["recruiterDashboard"],
      });

      queryClient.invalidateQueries({
        queryKey: ["myJobs"],
      });

      queryClient.invalidateQueries({
        queryKey: ["jobApplications"],
      });
    };
    const handleApplicationStatusUpdate = (payload) => {
      

      queryClient.invalidateQueries({
        queryKey: ["myApplications"],
      });
    };
    const handleRecruiterCreated = (payload) => {
     

      queryClient.invalidateQueries({
        queryKey: ["adminRecruiters"],
      });

      queryClient.invalidateQueries({
        queryKey: ["adminAnalytics"],
      });
    };
    const handleAdminJobUpdated = (payload) => {
      

      queryClient.invalidateQueries({
        queryKey: ["adminAnalytics"],
      });

      queryClient.invalidateQueries({
        queryKey: ["adminJobs"],
      });
    };
    const handleAdminApplicationStatusUpdated = (payload) => {

      queryClient.invalidateQueries({
        queryKey: ["adminAnalytics"],
      });
    };
    const handleAdminUserCreated = (payload) => {

  queryClient.invalidateQueries({
    queryKey: ["adminAnalytics"],
  });

  queryClient.invalidateQueries({
    queryKey: ["adminUsers"],
  });
};
const handleAdminApplicationCreated = () => {

  queryClient.invalidateQueries({
    queryKey: ["adminAnalytics"],
  });
};

const handleAdminApplicationWithdrawn = () => {
  queryClient.invalidateQueries({
    queryKey: ["adminAnalytics"],
  });
};

    socket.on("notification:new", handleNotification);
    socket.on("job:application-count-updated", handleApplicationUpdate);
    socket.on("application:status-updated", handleApplicationStatusUpdate);
    socket.on("admin:recruiter-created", handleRecruiterCreated);
    socket.on("admin:job-updated", handleAdminJobUpdated);
    socket.on("admin:application-status-updated",handleAdminApplicationStatusUpdated,);
    socket.on("admin:user-created", handleAdminUserCreated);
    socket.on("admin:application-created",handleAdminApplicationCreated);
    socket.on("admin:application-withdrawn",handleAdminApplicationWithdrawn);

    return () => {
      socket.off("notification:new", handleNotification);
      socket.off("job:application-count-updated", handleApplicationUpdate);
      socket.off("application:status-updated", handleApplicationStatusUpdate);
      socket.off("admin:recruiter-created", handleRecruiterCreated);
      socket.off("admin:job-updated", handleAdminJobUpdated);
      socket.off("admin:application-status-updated",handleAdminApplicationStatusUpdated,);
      socket.off("admin:user-created", handleAdminUserCreated);
      socket.off("admin:application-created",handleAdminApplicationCreated);
      socket.off("admin:application-withdrawn",handleAdminApplicationWithdrawn);

      console.log("❌ Global SocketEvents unmounted");
    };
  }, [queryClient]);

  return null;
};

export default SocketEvents;
