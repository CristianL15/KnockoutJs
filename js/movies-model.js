function MoviesModel() {
  var self = this;

  self.movies = ko.observableArray([]);
  self.genreToShow = ko.observable("all");
  self.displayAdvancedOptions = ko.observable(false);
  self.isLoading = ko.observable(false);
  self.hasError = ko.observable(false);
  self.errorMessage = ko.observable("");

  self.totalMovies = ko.pureComputed(function () {
    return self.movies().length;
  });

  self.visibleMoviesCount = ko.pureComputed(function () {
    return self.moviesToShow().length;
  });

  self.loadMovies = function () {
    self.isLoading(true);
    self.hasError(false);
    self.errorMessage("");

    fetch("data/movies.json")
      .then(function (response) {
        if (!response.ok) {
          throw new Error(
            "Error en la respuesta del servidor: " + response.status
          );
        }
        return response.json();
      })
      .then(function (data) {
        console.log("Datos recibidos:", data);
        var movieObjects = data.movies.map(function (movieData) {
          return new Movie(movieData.title, movieData.genre);
        });
        self.movies(movieObjects);
        self.isLoading(false);
      })
      .catch(function (error) {
        console.error("Error al cargar películas:", error);
        self.hasError(true);
        self.errorMessage("Error cargando las películas: " + error.message);
        self.isLoading(false);

        self.loadSampleData();
      });
  };

  self.saveToJson = function () {
    const movieData = {
      movies: self.movies().map(function (movie) {
        return {
          title: movie.title(),
          genre: movie.genre,
        };
      }),
    };

    fetch("/save-movies", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(movieData, null, 2),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Error al guardar las películas");
        }
        console.log("Películas guardadas correctamente");
      })
      .catch(function (error) {
        console.error("Error saving movies:", error);
        self.hasError(true);
        self.errorMessage("Error guardando las películas: " + error.message);
      });
  };

  self.addMovie = function (genre) {
    var newMovie = new Movie("Nueva película", genre);
    newMovie.isEditing(true);
    self.movies.push(newMovie);
    self.saveToJson();

    setTimeout(function () {
      var inputs = document.querySelectorAll(".movie-title-input");
      if (inputs.length > 0) {
        var lastInput = inputs[inputs.length - 1];
        lastInput.focus();
        lastInput.select();
      }
    }, 100);
  };

  self.removeMovie = function (movie) {
    self.movies.remove(movie);
    self.saveToJson();
  };

  self.moviesToShow = ko.pureComputed(function () {
    var desiredGenre = self.genreToShow();
    if (desiredGenre === "all") return self.movies();

    return ko.utils.arrayFilter(self.movies(), function (movie) {
      return movie.genre === desiredGenre;
    });
  });
}

ko.bindingHandlers.hasFocus = {
  init: function (element, valueAccessor) {
    var value = valueAccessor();

    var focusHandler = function () {
      value(true);
    };

    var blurHandler = function () {
      value(false);
    };

    element.addEventListener("focus", focusHandler);
    element.addEventListener("blur", blurHandler);

    ko.utils.domNodeDisposal.addDisposeCallback(element, function () {
      element.removeEventListener("focus", focusHandler);
      element.removeEventListener("blur", blurHandler);
    });
  },
  update: function (element, valueAccessor) {
    var value = ko.unwrap(valueAccessor());

    if (value) {
      setTimeout(function () {
        if (document.activeElement !== element) {
          console.log("Aplicando focus al elemento:", element);
          element.focus();
          element.select();
        }
      }, 10);
    }
  },
};

document.addEventListener("DOMContentLoaded", function () {
  var moviesModel = new MoviesModel();
  ko.applyBindings(moviesModel);
  moviesModel.loadMovies();
});
