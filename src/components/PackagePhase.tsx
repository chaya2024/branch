import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { IntakeData, TaskStatus } from '../App';
import { FileText, Building, Download, Printer, CheckCircle } from 'lucide-react';

interface PackagePhaseProps {
  intakeData: IntakeData;
  taskStatuses: Record<string, TaskStatus>;
}

export function PackagePhase({ intakeData, taskStatuses }: PackagePhaseProps) {
  const requiredForms = [
    {
      id: 'disability-form',
      name: 'טופס בקשה לוועדת נכות',
      description: 'טופס מס׳ 106 - בקשה להכרה בנכות',
      status: 'נדרש'
    },
    {
      id: 'medical-assessment',
      name: 'הערכה רפואית',
      description: 'דוח רפואי מקיף מרופא המשפחה',
      status: 'נדרש'
    },
    {
      id: 'benefits-application',
      name: 'טופס תביעת קצבאות',
      description: 'טופס מס׳ 210 - תביעת קצבת נכות',
      status: 'נדרש'
    }
  ];

  const attachedDocuments = [
    {
      name: 'תעודת זהות (צילום)',
      uploadDate: '15/01/2025',
      size: '245 KB'
    },
    {
      name: 'כרטיס ביטוח (צילום)',
      uploadDate: '15/01/2025',
      size: '189 KB'
    },
    {
      name: 'דוח רפואי קודם',
      uploadDate: '15/01/2025',
      size: '1.2 MB'
    }
  ];

  const targetOrganizations = [
    {
      name: 'מוסד לביטוח לאומי',
      department: 'מחלקת נכויות',
      contact: '*6050',
      status: 'הגשה נדרשת'
    },
    {
      name: intakeData.healthFund,
      department: 'מחלקת שירותי בריאות',
      contact: '*2700',
      status: 'הגשה נדרשת'
    },
    {
      name: 'משרד הרווחה',
      department: 'שירותים לבעלי מוגבלות',
      contact: '02-5085555',
      status: 'אופציונלי'
    }
  ];

  const handlePrintChecklist = () => {
    // Stubbed functionality
    console.log('Generating print checklist...');
  };

  const handleDownloadPackage = () => {
    // Stubbed functionality
    console.log('Downloading complete package...');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardHeader className="bg-gradient-to-r from-green-500 to-teal-600 text-white">
          <CardTitle className="flex items-center space-x-2 space-x-reverse text-right">
            <CheckCircle className="w-6 h-6" />
            <span>חבילת מסמכים מוכנה להגשה</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <p className="text-right text-gray-700">
            על בסיס המידע שסיפקת והמשימות שהשלמת, הכנו עבורך חבילת מסמכים מלאה להגשה לגורמים הרלוונטיים.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Required Forms */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 space-x-reverse text-right">
              <FileText className="w-5 h-5" />
              <span>טפסים נדרשים</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {requiredForms.map(form => (
                <div key={form.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <Badge variant="secondary">{form.status}</Badge>
                    <div className="text-right">
                      <h5 className="font-semibold">{form.name}</h5>
                      <p className="text-xs text-gray-600">{form.description}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" className="w-full">
                    <Download className="w-4 h-4 ml-2" />
                    הורד טופס
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Attached Documents */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 space-x-reverse text-right">
              <FileText className="w-5 h-5" />
              <span>מסמכים מצורפים</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {attachedDocuments.map((doc, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="text-left text-xs text-gray-500">
                    <p>{doc.uploadDate}</p>
                    <p>{doc.size}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-sm">{doc.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Target Organizations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 space-x-reverse text-right">
            <Building className="w-5 h-5" />
            <span>גורמים להגשה</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {targetOrganizations.map((org, index) => (
              <div key={index} className="border rounded-lg p-4 text-right">
                <h5 className="font-semibold mb-1">{org.name}</h5>
                <p className="text-sm text-gray-600 mb-2">{org.department}</p>
                <p className="text-xs text-gray-500 mb-3">טלפון: {org.contact}</p>
                <Badge 
                  variant={org.status === 'הגשה נדרשת' ? 'default' : 'secondary'}
                  className="text-xs"
                >
                  {org.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex space-x-4 space-x-reverse justify-center">
        <Button
          onClick={handlePrintChecklist}
          variant="outline"
          className="flex items-center space-x-2 space-x-reverse"
        >
          <Printer className="w-4 h-4" />
          <span>צור צ׳ק-ליסט להדפסה</span>
        </Button>
        
        <Button
          onClick={handleDownloadPackage}
          className="bg-indigo-600 hover:bg-indigo-700 flex items-center space-x-2 space-x-reverse"
        >
          <Download className="w-4 h-4" />
          <span>הורד חבילה מלאה</span>
        </Button>
      </div>
    </div>
  );
}