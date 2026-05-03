import type { UserData } from '../context/UserContext';

export const generateVotingPlanPDF = (
  userData: UserData, 
  eligibilityStatus: string, 
  actionPlan: {title: string, desc: string, status: string}[]
) => {
  return generateVotingPlanPDFAsync(userData, eligibilityStatus, actionPlan);
};

export async function generateVotingPlanPDFAsync(
  userData: UserData, 
  eligibilityStatus: string, 
  actionPlan: {title: string, desc: string, status: string}[]
) {
  const { default: jsPDF } = await import('jspdf');
  const doc = new jsPDF();
  const timestamp = new Date().toLocaleString();

  // Header
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text("Election Guardian AI", 105, 20, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text("Your Personalized Voting Action Plan", 105, 30, { align: 'center' });

  // User Context Section
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text("User Profile", 20, 55);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Age: ${userData.age}`, 20, 65);
  doc.text(`Location: ${userData.location}`, 20, 72);
  doc.text(`Voter ID Status: ${userData.voterIdStatus}`, 20, 79);
  doc.text(`Residency: ${userData.residency}`, 20, 86);
  
  // Status Banner
  doc.setFillColor(241, 245, 249); // slate-100
  doc.rect(130, 50, 60, 30, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(8);
  doc.text("ELIGIBILITY STATUS", 160, 58, { align: 'center' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(eligibilityStatus, 160, 68, { align: 'center' });

  // Action Plan
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text("Your 3-Step Action Plan", 20, 105);
  
  let yPos = 115;
  actionPlan.forEach((step, index) => {
    doc.setFillColor(59, 130, 246); // blue-600
    doc.circle(25, yPos - 1, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.text((index + 1).toString(), 25, yPos, { align: 'center' });
    
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(step.title, 35, yPos);
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const splitDesc = doc.splitTextToSize(step.desc, 150);
    doc.text(splitDesc, 35, yPos + 7);
    
    yPos += 20 + (splitDesc.length * 2);
  });

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated on: ${timestamp}`, 20, 280);
  doc.text("This plan is for informational purposes only. Please verify with local election authorities.", 105, 285, { align: 'center' });

  doc.save(`VotingPlan_${userData.location || 'User'}.pdf`);
}
