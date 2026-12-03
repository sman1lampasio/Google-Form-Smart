import { FormDataState, PublishResult } from '../types/form';
import { formatMathForGoogleForms } from '../utils/mathFormatter';

export async function publishFormToGoogle(
  formData: FormDataState,
  accessToken: string
): Promise<PublishResult> {
  if (!accessToken) {
    throw new Error('Token otentikasi Google tidak ditemukan. Silakan login terlebih dahulu.');
  }

  const cleanFormTitle = formatMathForGoogleForms(formData.title || 'Bank Soal Google Form');

  // 1. Create Form
  const createRes = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      info: {
        title: cleanFormTitle,
        documentTitle: cleanFormTitle,
      },
    }),
  });

  if (!createRes.ok) {
    const errorData = await createRes.json().catch(() => ({}));
    throw new Error(
      errorData?.error?.message ||
        `Gagal membuat Google Form (${createRes.status} ${createRes.statusText})`
    );
  }

  const createdForm = await createRes.json();
  const formId = createdForm.formId;
  const safeFormId = encodeURIComponent(formId.trim());

  // 2. Prepare batchUpdate requests
  const requests: any[] = [];

  // Description update
  if (formData.description) {
    requests.push({
      updateFormInfo: {
        info: {
          description: formatMathForGoogleForms(formData.description),
        },
        updateMask: 'description',
      },
    });
  }

  // Quiz setting update
  if (formData.theme.isQuiz) {
    requests.push({
      updateSettings: {
        settings: {
          quizSettings: {
            isQuiz: true,
          },
        },
        updateMask: 'quizSettings.isQuiz',
      },
    });
  }

  // Add questions with clean math notation
  formData.questions.forEach((q, index) => {
    const cleanTitle = formatMathForGoogleForms(q.title);
    const itemObj: any = {
      title: cleanTitle,
    };

    if (q.type === 'RADIO' || q.type === 'CHECKBOX' || q.type === 'DROP_DOWN') {
      const optionsList = q.options && q.options.length > 0 ? q.options : ['Opsi 1', 'Opsi 2'];
      const options = optionsList.map((opt) => ({
        value: formatMathForGoogleForms(opt),
      }));

      const questionDetail: any = {
        required: q.required,
        choiceQuestion: {
          type: q.type,
          options,
          shuffle: formData.theme.shuffleOptions,
        },
      };

      if (formData.theme.isQuiz) {
        questionDetail.grading = {
          pointValue: q.points || formData.theme.defaultPoints || 10,
        };

        if (q.correctAnswer) {
          questionDetail.grading.correctAnswers = {
            answers: [{ value: formatMathForGoogleForms(q.correctAnswer) }],
          };
        }

        if (q.explanation) {
          questionDetail.grading.generalFeedback = {
            text: formatMathForGoogleForms(q.explanation),
          };
        }
      }

      itemObj.questionItem = {
        question: questionDetail,
      };
    } else {
      // Short answer or Paragraph
      const isParagraph = q.type === 'PARAGRAPH';
      const questionDetail: any = {
        required: q.required,
        textQuestion: {
          paragraph: isParagraph,
        },
      };

      if (formData.theme.isQuiz) {
        questionDetail.grading = {
          pointValue: q.points || formData.theme.defaultPoints || 10,
        };
        if (q.explanation) {
          questionDetail.grading.generalFeedback = {
            text: formatMathForGoogleForms(q.explanation),
          };
        }
      }

      itemObj.questionItem = {
        question: questionDetail,
      };
    }

    requests.push({
      createItem: {
        item: itemObj,
        location: {
          index,
        },
      },
    });
  });

  // Execute batchUpdate if there are items/settings
  if (requests.length > 0) {
    const updateRes = await fetch(
      `https://forms.googleapis.com/v1/forms/${safeFormId}:batchUpdate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ requests }),
      }
    );

    if (!updateRes.ok) {
      const errorData = await updateRes.json().catch(() => ({}));
      console.warn('Batch update issue:', errorData);
      // Even if batchUpdate throws minor warnings, form was created
    }
  }

  const editUrl = `https://docs.google.com/forms/d/${formId}/edit`;
  const responderUrl = createdForm.responderUri || `https://docs.google.com/forms/d/e/${formId}/viewform`;

  return {
    formId,
    title: formData.title,
    editUrl,
    responderUrl,
    publishedAt: new Date().toLocaleString('id-ID'),
  };
}
