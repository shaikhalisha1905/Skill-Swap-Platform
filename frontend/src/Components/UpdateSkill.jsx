import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import "../Style/AddSkill.css";

function UpdateSkill() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [skill, setSkill] = useState("");
  const [category, setCategory] = useState("");
  const [otherCategory, setOtherCategory] = useState("");
  const [description, setDescription] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [document, setDocument] = useState(null);

  const [oldDocument, setOldDocument] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);


  // Fetch existing skill
  useEffect(() => {
    const fetchSkill = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/skills/my-skills/${JSON.parse(
            localStorage.getItem("user")
          )._id}`
        );

        const data = await response.json();

        if (response.ok) {
          const existingSkill = data.find(
            (item) => item._id === id
          );

          if (!existingSkill) {
            setError("Skill not found.");
            setLoading(false);
            return;
          }

          setSkill(existingSkill.skill);
          setCategory(existingSkill.category);
          setDescription(existingSkill.description);
          setAdditionalInfo(
            existingSkill.additionalInfo || ""
          );
          setOldDocument(
            existingSkill.document || ""
          );

          // If category is not one of the predefined categories
          const predefinedCategories = [
            "Technology",
            "Programming",
            "Web Development",
            "Database",
            "Design",
            "Marketing",
            "Communication",
            "Finance",
          ];

          if (
            !predefinedCategories.includes(
              existingSkill.category
            )
          ) {
            setCategory("Other");
            setOtherCategory(
              existingSkill.category
            );
          }

        } else {
          setError(
            data.message || "Failed to load skill."
          );
        }

      } catch (error) {
        console.error(error);
        setError(
          "Server error. Please try again."
        );
      }

      setLoading(false);
    };

    fetchSkill();
  }, [id]);


  // Update skill
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setUpdating(true);

    if (
      category === "Other" &&
      !otherCategory.trim()
    ) {
      setError("Please enter your category.");
      setUpdating(false);
      return;
    }

    try {
      const formData = new FormData();

      formData.append("skill", skill);

      formData.append(
        "category",
        category === "Other"
          ? otherCategory.trim()
          : category
      );

      formData.append(
        "description",
        description
      );

      formData.append(
        "additionalInfo",
        additionalInfo
      );

      if (document) {
        formData.append("document", document);
      }

      const response = await fetch(
        `http://localhost:5000/api/skills/update/${id}`,
        {
          method: "PUT",
          body: formData,
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);

        setTimeout(() => {
          navigate("/my-skills");
        }, 1500);

      } else {
        setError(
          data.message ||
            "Failed to update skill."
        );
      }

    } catch (error) {
      console.error(error);

      setError(
        "Server error. Please try again."
      );

    } finally {
      setUpdating(false);
    }
  };


  if (loading) {
    return (
      <div className="add-skill-page">
        <div className="skill-form-card">
          <h2>Loading Skill...</h2>
        </div>
      </div>
    );
  }


  if (error && !skill) {
    return (
      <div className="add-skill-page">
        <div className="skill-form-card">
          <p className="error-message">
            {error}
          </p>

          <Link to="/my-skills">
            ← Back to My Skills
          </Link>
        </div>
      </div>
    );
  }


  return (
    <div className="add-skill-page">

      {/* NAVBAR */}
      <nav className="simple-nav">

        <Link to="/my-skills">
          ← My Skills
        </Link>

        <h2>
          Skill<span>Swap</span>
        </h2>

      </nav>


      {/* FORM CARD */}
      <div className="skill-form-card">

        <h1>Update Your Skill</h1>

        <p>
          <br />
          Update your skill information and save
          the changes.
        </p>


        <form onSubmit={handleSubmit}>

          {/* SKILL */}
          <label>Skill Name</label>

          <input
            type="text"
            placeholder="e.g. Web Development"
            value={skill}
            onChange={(e) =>
              setSkill(e.target.value)
            }
            required
          />


          {/* CATEGORY */}
          <label>Category</label>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);

              if (e.target.value !== "Other") {
                setOtherCategory("");
              }
            }}
            required
          >

            <option value="">
              Select Category
            </option>

            <option value="Technology">
              Technology
            </option>

            <option value="Programming">
              Programming
            </option>

            <option value="Web Development">
              Web Development
            </option>

            <option value="Database">
              Database
            </option>

            <option value="Design">
              Design
            </option>

            <option value="Marketing">
              Marketing
            </option>

            <option value="Communication">
              Communication
            </option>

            <option value="Finance">
              Finance
            </option>

            <option value="Other">
              Other
            </option>

          </select>


          {/* OTHER CATEGORY */}
          {category === "Other" && (

            <>
              <label>
                Enter Your Category
              </label>

              <input
                type="text"
                placeholder="e.g. Photography, Cooking..."
                value={otherCategory}
                onChange={(e) =>
                  setOtherCategory(
                    e.target.value
                  )
                }
                required
              />
            </>

          )}


          {/* DESCRIPTION */}
          <label>Description</label>

          <textarea
            placeholder="Describe your skill..."
            value={description}
            onChange={(e) =>
              setDescription(
                e.target.value
              )
            }
            required
          />


          {/* ADDITIONAL INFORMATION */}
          <label>
            Additional Information
          </label>

          <textarea
            className="additional-info"
            placeholder="Add any additional information about your skill or work..."
            value={additionalInfo}
            onChange={(e) =>
              setAdditionalInfo(
                e.target.value
              )
            }
          />


          {/* OLD DOCUMENT */}
          {oldDocument && (

            <div className="document-display">

              <b>
                Current Document:
              </b>

              <a
                href={`http://localhost:5000/uploads/${oldDocument}`}
                target="_blank"
                rel="noreferrer"
              >
                📄 View Current Document
              </a>

            </div>

          )}


          {/* NEW DOCUMENT */}
          <label>
            Upload New Document
          </label>

          <input
            type="file"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            onChange={(e) =>
              setDocument(
                e.target.files[0]
              )
            }
          />

          <small className="file-help">
            Upload a new document only if you
            want to replace the current one.
            (PDF, DOC, DOCX, JPG, PNG — Max 10 MB)
          </small>


          {/* BUTTON */}
          <button
            type="submit"
            disabled={updating}
          >
            {updating
              ? "Updating Skill..."
              : "Update Skill"}
          </button>

        </form>


        {/* SUCCESS */}
        {message && (
          <p className="success-message">
            {message}
          </p>
        )}


        {/* ERROR */}
        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

      </div>

    </div>
  );
}

export default UpdateSkill;